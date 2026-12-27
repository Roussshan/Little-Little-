import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from ai import ask_lli

from flask import Response, stream_with_context
from ai import ask_lli, stream_lli


app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

@app.route("/")
def index():
    return "Die"

@app.route("/api/ask", methods=["GET", "POST"])
def get_response():
    if request.method == "POST":
        payload = request.get_json(silent=True) or {}
        prompt = (payload.get("prompt") or "").strip()
        mode = payload.get("mode") or "general"
        context = payload.get("context")
    else:
        prompt = (request.args.get("prompt") or "").strip()
        mode = request.args.get("mode") or "general"
        context = None

    if not prompt:
        return jsonify({"error": "Prompt is required"}), 400

    result = ask_lli(prompt, mode=mode, context=context)
    if "error" in result:
        return jsonify(result), 502

    return jsonify({
        "data": result["answer"],
        "flag": result.get("flag", "ok"),
        "mode": result.get("mode", mode),
    })

@app.route("/api/ask/stream", methods=["POST"])
def stream_response():
    payload = request.get_json(silent=True) or {}
    prompt = (payload.get("prompt") or "").strip()
    mode = payload.get("mode") or "general"
    context = payload.get("context")

    if not prompt:
        return jsonify({"error": "Prompt is required"}), 400

    headers = {
        "Cache-Control": "no-cache",
        "X-Accel-Buffering": "no", 
    }
    return Response(
        stream_with_context(stream_lli(prompt, mode=mode, context=context)),
        mimetype="text/event-stream",
        headers=headers,
    )