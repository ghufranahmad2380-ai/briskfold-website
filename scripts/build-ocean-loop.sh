#!/bin/sh
set -eu

# Build a moving 3-second loop entirely from the supplied v4 video.
# The water and gold light come from steady-light frames 4-8 seconds.
# An original soft cloud glow from 1.25-4.25 seconds repeats only in the upper sky.
# The final second blends moving wave frames into the next cycle; no optical flow is used.
ffmpeg -hide_banner -loglevel error \
  -i ocean/briskfold-cinematic-ocean-hero-v4.mp4 \
  -filter_complex '[0:v]trim=start_frame=120:end_frame=168,setpts=PTS-STARTPTS[mid];[0:v]trim=start_frame=168:end_frame=192,setpts=PTS-STARTPTS[tail];[0:v]trim=start_frame=96:end_frame=120,setpts=PTS-STARTPTS[head];[tail][head]xfade=transition=fade:duration=0.958333:offset=0[bridge];[mid][bridge]concat=n=2:v=1:a=0,format=yuv444p[base];[0:v]trim=start_frame=30:end_frame=102,setpts=PTS-STARTPTS,format=yuv444p[cloud];[base][cloud]blend=all_expr=A*(1-0.78*clip((520-Y)/120\,0\,1))+B*0.78*clip((520-Y)/120\,0\,1),format=yuv420p[v]' \
  -map '[v]' -an -c:v libx264 -preset slow -crf 18 -movflags +faststart -y \
  public/ocean/briskfold-lightning-ocean-loop-1080p.mp4
