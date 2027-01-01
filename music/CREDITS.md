# The music of Rimewall

All pieces are original, written for the game in `tools/music/score.py` and played by sampled instruments:

- Drum kits: avldrums, Copyright 2015 Glen MacArthur, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- All other instruments: MuseScore General SoundFont, MIT license, based on FluidR3 by Frank Wen

The recordings in this folder are shared under the same CC BY-SA 3.0 license.

To write them again on Ubuntu: `apt install fluidsynth ffmpeg avldrums.lv2-soundfont musescore-general-soundfont-lossless`, `pip install numpy scipy`, then in `tools/music`: `mkdir set && python3 score.py [name]`. A name is a file here without `.mp3`.
