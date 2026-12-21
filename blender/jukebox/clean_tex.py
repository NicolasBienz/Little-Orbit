"""Clean the jukebox's generated texture: smooth its noise while keeping edges (edge-preserving filter), a touch of
sharpening and colour, and spread every island's edge colour out into the black gaps around it (so mip-mapping and
seams don't bleed black). python3 clean_tex.py src.png out.png"""
import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1]);im=cv2.resize(im,(2048,2048),interpolation=cv2.INTER_AREA)
a=cv2.edgePreservingFilter(im,flags=1,sigma_s=18,sigma_r=0.22)
bl=cv2.GaussianBlur(a,(0,0),1.2);a=cv2.addWeighted(a,1.45,bl,-.45,0)                       # unsharp
hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV).astype(np.float32);hsv[...,1]=np.clip(hsv[...,1]*1.12,0,255);hsv[...,2]=np.clip((hsv[...,2]-128)*1.06+132,0,255)
a=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR)
mask=(im.max(axis=2)>12).astype(np.uint8)                                                      # the islands
k=np.ones((3,3),np.uint8);out=a.copy();m=mask.copy()
for _ in range(10):
    d=cv2.dilate(out*m[...,None],k);dm=cv2.dilate(m,k);cnt=cv2.dilate(m.astype(np.float32),k)
    # average of the filled neighbours for newly reached pixels
    s=cv2.boxFilter((out*m[...,None]).astype(np.float32),-1,(3,3),normalize=False);c=cv2.boxFilter(m.astype(np.float32),-1,(3,3),normalize=False)
    new=(dm>0)&(m==0);avg=(s/np.maximum(c,1)[...,None]).astype(np.uint8);out[new]=avg[new];m=dm
cv2.imwrite(sys.argv[2],out)
