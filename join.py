import json;from PIL import Image
m=json.load(open('looks/n.txt'));I=[Image.open(f'looks/{k}.png').convert('RGB') for k in range(m['n'])];c=m['cols'];w=max(i.width for i in I);h=max(i.height for i in I);W=Image.new('RGB',(w*c,h*-(-len(I)//c)))
for k,i in enumerate(I):W.paste(i,(k%c*w,k//c*h))
W.save(m['out'])
