"""Fix the roadrunner's eyes in its texture (and tidy the rest a little): on the eye triangles (eyes.json), every grey or
white or black texel is redrawn as clean white or clean black, split at a smooth threshold after a median filter (so the
blotchy greys, the noise in the pupils and the ragged edges between white and black go); coloured texels there (the purple
round the eyes) stay. Then gaps between islands are filled from their edges. 2048 px out.
python3 fix_tex.py tex.png eyes.json out.png"""
import sys,json,cv2,numpy as np
im=cv2.imread(sys.argv[1]);E=json.load(open(sys.argv[2]));H,W=im.shape[:2]
mask=np.zeros((H,W),np.uint8)
for t in E['tris']:cv2.fillPoly(mask,[np.array([[u*W,v*H] for u,v in t],np.int32)],255)
mask=cv2.dilate(mask,np.ones((5,5),np.uint8))
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);g=cv2.medianBlur(g,11);g=cv2.GaussianBlur(g,(0,0),2.4).astype(np.float32)/255
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);grey=(hsv[...,1]<60)|(hsv[...,2]<70)
k=np.clip((g-.36)/(.5-.36),0,1);k=k*k*(3-2*k)
white=np.array([244,246,246],np.float32);black=np.array([18,14,16],np.float32)
clean=(black[None,None,:]*(1-k[...,None])+white[None,None,:]*k[...,None]).astype(np.uint8)
sel=(mask>0)&grey;out=im.copy();out[sel]=clean[sel]
out=cv2.resize(out,(2048,2048),interpolation=cv2.INTER_AREA)
m=(cv2.resize(im,(2048,2048),interpolation=cv2.INTER_AREA).max(axis=2)>10).astype(np.uint8);kk=np.ones((3,3),np.uint8)
for _ in range(8):
    s=cv2.boxFilter((out*m[...,None]).astype(np.float32),-1,(3,3),normalize=False);c=cv2.boxFilter(m.astype(np.float32),-1,(3,3),normalize=False)
    dm=cv2.dilate(m,kk);new=(dm>0)&(m==0);avg=(s/np.maximum(c,1)[...,None]).astype(np.uint8);out[new]=avg[new];m=dm
cv2.imwrite(sys.argv[3],out)
