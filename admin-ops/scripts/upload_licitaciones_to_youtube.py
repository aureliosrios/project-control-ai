"""Script para subir el video del Agente de Licitaciones y Propuestas Técnicas (Cerebro Digital) a YouTube en modo PÚBLICO."""
import json
import os
import re
import sys
import time
from pathlib import Path

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

from google.auth.transport.requests import AuthorizedSession, Request
from google.oauth2.credentials import Credentials

TOKEN_PATHS = [
    Path(r"D:\Project Control AI\project-control-ai\admin-ops\token_youtube.json"),
    Path(r"D:\Project Control AI\project-control-ai\token_youtube.json"),
    Path(r"D:\Project Control AI\Administración de datos\token_youtube.json"),
]

VIDEO_INFO = {
    "id_name": "Agente_Licitaciones_Propuestas_Tecnicas_Cerebro_Digital",
    "file": Path(r"D:\Soluciones Agenticas\16.-Licitaciones propuestas tecnicas_Cerebro digital\Prueba del agente de Licitación\Agente de licitación.mp4"),
    "title": "Agente de IA: Cerebro Digital para Licitaciones y Propuestas Técnicas (Sobre 1 y Sobre 2)",
    "tags": [
        "Agente IA", "Cerebro Digital", "Licitaciones", "Propuestas Tecnicas",
        "Propuesta Economica", "SEACE", "OSCE", "OECE", "Construccion",
        "Ingenieria Civil", "Presupuestos S10", "Cronograma MS Project", "DCMA",
        "Project Control AI", "Aurelio Solorzano"
    ],
    "description": """🚀 AGENTE DE IA: CEREBRO DIGITAL PARA LICITACIONES Y PROPUESTAS TÉCNICAS MULTIAGÉNTICAS
Demostración práctica en licitación pública real de obra: cómo transformar bases, EETT, planos, metrados y documentos de la empresa (PDF, Word y Excel) en un Cerebro Digital trazable para estructurar, redactar y auditar tu Propuesta Técnica (Sobre N.° 1) y validar tu Oferta Económica (Sobre N.° 2) antes de presentar.

📌 ¿QUÉ RESUELVE ESTE AGENTE EN 3 FASES?
1️⃣ Fase 1 (Acondicionamiento): Convierte automáticamente bases, EETT, metrados y estudios (PDF/Word/Excel) a formato ligero (.md/.json), construye el Cerebro Digital v1, arma las 7 carpetas operativas del postor y genera el Índice y Plan de Llenado.
2️⃣ Fase 2 (Llenado Acompañado): Organiza toda la documentación de la empresa postora, aplica separación estricta entre Sobre N.° 1 (sin precios) y Sobre N.° 2 (oferta económica), y audita el semáforo de completitud por carpeta.
3️⃣ Fase 3 (Cerebro Digital v2 y Propuesta Final): Indexa y cruza todo el expediente (convocante + postor), ejecuta controles de cumplimiento (administrativo, técnico, planeamiento, económico y contractual), redacta la Propuesta Técnica Consolidada y emite el Informe de Consideraciones y Mejoras en Markdown, Word (.docx) y PDF.

📲 ¿QUIERES ADQUIRIR ESTE AGENTE O IMPLEMENTARLO EN TU EMPRESA?
👉 WhatsApp directo: https://wa.me/51993147501?text=Hola%20Ing.%20Aurelio,%20vi%20el%20video%20del%20Agente%20de%20Licitaciones%20y%20Propuestas%20Tecnicas%20y%20deseo%20adquirirlo
📞 Teléfono / WhatsApp: +51 993 147 501
🌐 Plataforma oficial: https://projectcontrolai.com/servicios?tab=agentes#agentes
🎓 Formación y Clases en Vivo: https://projectcontrolai.com/formacion

#AgenteIA #CerebroDigital #Licitaciones #PropuestasTecnicas #IngenieriaCivil #Construccion #SEACE #ProjectControlAI #AurelioSolorzano
"""
}


def save_json(path, data):
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(tmp, p)


def get_authenticated_session():
    found_token = next((tp for tp in TOKEN_PATHS if tp.exists()), None)
    if not found_token:
        raise FileNotFoundError(f"Token no encontrado en: {TOKEN_PATHS}")
    print(f"Cargando credenciales OAuth desde: {found_token}")
    creds = Credentials.from_authorized_user_file(found_token)
    if creds.expired and creds.refresh_token:
        print("Refrescando token OAuth de YouTube...")
        creds.refresh(Request())
        creds_json = json.loads(creds.to_json())
        for tp in TOKEN_PATHS:
            try:
                save_json(tp, creds_json)
            except Exception:
                pass
    if not creds.valid:
        raise ValueError("Token de YouTube no válido. Ejecute auth_youtube.py")
    return AuthorizedSession(creds)


def next_offset(response):
    val = response.headers.get("Range", "")
    if not val:
        return 0
    m = re.fullmatch(r"bytes=0-(\d+)", val)
    if not m:
        raise ValueError(f"Range header inesperado: {val}")
    return int(m[1]) + 1


def upload_video(session, vinfo):
    video_path = vinfo["file"]
    if not video_path.exists():
        raise FileNotFoundError(f"Video no encontrado en: {video_path}")
    total_size = video_path.stat().st_size
    print(f"SUBIENDO VIDEO A YOUTUBE: {vinfo['title']} ({total_size / (1024 * 1024):.2f} MB)")

    metadata = {
        "snippet": {
            "title": vinfo["title"],
            "description": vinfo["description"],
            "tags": vinfo["tags"],
            "categoryId": "27",
            "defaultLanguage": "es",
            "defaultAudioLanguage": "es",
        },
        "status": {
            "privacyStatus": "public",
            "selfDeclaredMadeForKids": False,
        },
    }

    init_res = session.post(
        "https://www.googleapis.com/upload/youtube/v3/videos",
        params={"uploadType": "resumable", "part": "snippet,status"},
        headers={
            "X-Upload-Content-Length": str(total_size),
            "X-Upload-Content-Type": "video/mp4",
        },
        json=metadata,
        timeout=60,
    )
    if init_res.status_code != 200:
        print(f"Init response ({init_res.status_code}): {init_res.text}")
    init_res.raise_for_status()
    upload_url = init_res.headers.get("Location")
    if not upload_url:
        raise ValueError("YouTube no devolvió una URL de subida resumible")

    chunk_size = 8 * 1024 * 1024
    uploaded_bytes = 0
    t0 = time.time()

    with video_path.open("rb") as f:
        while uploaded_bytes < total_size:
            chunk = f.read(chunk_size)
            chunk_len = len(chunk)
            headers = {
                "Content-Type": "video/mp4",
                "Content-Length": str(chunk_len),
                "Content-Range": f"bytes {uploaded_bytes}-{uploaded_bytes + chunk_len - 1}/{total_size}",
            }
            for attempt in range(5):
                try:
                    res = session.put(upload_url, headers=headers, data=chunk, timeout=120)
                    if res.status_code in (200, 201):
                        data = res.json()
                        video_id = data.get("id")
                        print(f"\nSUBIDA COMPLETADA en {time.time() - t0:.1f}s -> Video ID: {video_id}")
                        return {
                            "name": vinfo["id_name"],
                            "id": video_id,
                            "url": f"https://youtu.be/{video_id}",
                            "title": vinfo["title"],
                        }
                    elif res.status_code == 308:
                        uploaded_bytes = next_offset(res)
                        f.seek(uploaded_bytes)
                        break
                    else:
                        print(f"Respuesta {res.status_code}: {res.text}")
                        time.sleep(2)
                except Exception as ex:
                    print(f"Reintento {attempt + 1}: {ex}")
                    time.sleep(3)
                    if attempt == 4:
                        raise
    raise RuntimeError("Subida terminada sin confirmación de ID por YouTube")


def main():
    session = get_authenticated_session()
    res = upload_video(session, VIDEO_INFO)
    out_json = Path(r"D:\Project Control AI\project-control-ai\admin-ops\scripts\youtube_upload_licitaciones_result.json")
    save_json(out_json, res)
    print(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
