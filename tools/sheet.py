import sys,glob,math
from PIL import Image
d,names=sys.argv[1],sys.argv[2:];c=2;W,H=960,540;im=Image.new('RGB',(W*c,H*math.ceil(len(names)/c)))
for i,n in enumerate(names): im.paste(Image.open(f'{d}/{n}.jpg').resize((W,H)),(i%c*W,i//c*H))
im.save(d+'/sheet.jpg',quality=88)
