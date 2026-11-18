#!/bin/sh
# Contact sheet of a clip: one frame every N seconds, tiled.  sheet.sh clip.mp4 out.png [every] [cols]
FF="$(dirname "$0")/../node_modules/ffmpeg-static/ffmpeg"
EVERY=${3:-1}; COLS=${4:-4}
"$FF" -y -loglevel error -i "$1" -vf "fps=1/$EVERY,scale=480:-1,drawtext=text='%{pts\:hms}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=${COLS}x5" -frames:v 1 "$2"
