# Paintings

Put a `.jpg`, `.png` or `.webp` in this folder and it becomes a painting in the game: Build → House → Paintings.

- Every painting is square. A picture that isn't gets cut to a square by itself: the middle stays. To keep another part, add a line to `crop.json`: `{"file-name": [x, y, side]}` (the corner and the size of the square, in the picture's pixels).
- The file's name is the name in the game: `space-cat.jpg` → "Space cat". Keep the name once it's in the game, or paintings that are already hanging disappear.
- About 640 pixels a side is plenty.
- New pictures appear after the next build of the game (`python3 build.py`, needs Pillow), not by themselves.
