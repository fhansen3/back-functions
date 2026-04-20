from flask import Flask, request, jsonify
import os
import datetime
import firebase_admin
from firebase_admin import credentials, db


def initialize_firebase_admin() -> None:
    """Initialize Firebase Admin SDK with Realtime Database support.

    Looks for GOOGLE_APPLICATION_CREDENTIALS (ADC) or falls back to
    using default credentials if running on GCP. Requires DATABASE_URL env.
    """
    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        raise RuntimeError("Missing DATABASE_URL environment variable for RTDB")

    if not firebase_admin._apps:
        # Use Application Default Credentials (recommended on GCP). If running locally,
        # set GOOGLE_APPLICATION_CREDENTIALS to a service account JSON.
        cred = credentials.ApplicationDefault()
        firebase_admin.initialize_app(cred, {
            'databaseURL': database_url
        })


def format_datetime(dt: datetime.datetime) -> str:
    # dd/mm/yy HH:MM
    return dt.strftime('%d/%m/%y %H:%M')


def find_all_senders(obj) -> list:
    senders = []
    if isinstance(obj, list):
        for item in obj:
            sender = (((item or {}).get('message') or {}).get('source') or {}).get('sender')
            if sender is not None:
                senders.append(sender)
    else:
        sender = (((obj or {}).get('message') or {}).get('source') or {}).get('sender')
        if sender is not None:
            senders.append(sender)
    return senders


app = Flask(__name__)


@app.route('/webhook', methods=['POST'])
def webhook():
    initialize_firebase_admin()

    body = request.get_json(silent=True) or {}

    # Create date key YYYYMMDD
    now = datetime.datetime.utcnow()
    date_key = now.strftime('%Y%m%d')

    # Save full webhook
    webhook_ref = db.reference(f'webhooks/{date_key}').push()
    webhook_ref.set(body)

    # Save senders with -3 hours offset
    sender_dt = now - datetime.timedelta(hours=3)
    formatted_time = format_datetime(sender_dt)

    senders = find_all_senders(body)
    for sender in senders:
        sender_ref = db.reference(f'senders/{sender}')
        sender_ref.set({
            'time': formatted_time
        })

    return jsonify({
        'status': 'ok',
        'saved_senders': len(senders)
    })


@app.route('/health')
def health():
    return 'ok'


if __name__ == '__main__':
    # For local testing only
    port = int(os.environ.get('PORT', '8080'))
    app.run(host='0.0.0.0', port=port)


