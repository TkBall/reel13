# Joins the eight stills of the last fall into one moving picture, plus a still for people who prefer less motion.
from PIL import Image
f = [Image.open(f'view/trip{i}.webp').convert('RGB') for i in range(8)]
f[0].save('public/page/trip.webp', save_all=True, append_images=f[1:], duration=125, loop=0, quality=86, method=6)
f[7].save('public/page/tripstill.webp', quality=86, method=6)
