import sys
from PIL import Image
o,c,*n=sys.argv[1:];c=int(c);I=[Image.open(f).convert('RGB') for f in n];w=max(i.width for i in I);h=max(i.height for i in I);W=Image.new('RGB',(w*c,h*-(-len(I)//c)))
for k,i in enumerate(I):W.paste(i,(k%c*w,k//c*h))
W.save(o)
