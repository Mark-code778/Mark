import sys
from PIL import Image
ids=[int(x) for x in sys.argv[2:]]
ims=[Image.open(f'preview/scene-{i:02d}.png').resize((432,768)) for i in ids]
o=Image.new('RGB',(442*len(ims),768),'white')
for k,i in enumerate(ims):o.paste(i,(k*442,0))
o.save(sys.argv[1],quality=85)
