import glob,os,sys,numpy as np,cv2,subprocess
from multiprocessing import Pool
src,out,fps=sys.argv[1],sys.argv[2],sys.argv[3]
lut=((np.arange(256)/255)**2.2).astype(np.float32)
def avg(f):
    fs=sorted(glob.glob(f'{src}/{f:05d}_*.jpg'));acc=None
    ims=[cv2.imread(x) for x in fs]
    if all(np.array_equal(ims[0],i) for i in ims[1:]): return ims[0].tobytes()
    for im in ims: a=lut[im]; acc=a if acc is None else acc+a
    return np.clip((acc/len(ims))**(1/2.2)*255+.5,0,255).astype(np.uint8).tobytes()
if __name__=='__main__':
    n=len(glob.glob(f'{src}/*.ok'))
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r',fps,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','medium','-crf','15','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],stdin=subprocess.PIPE)
    with Pool(3) as po:
        for b in po.imap(avg,range(n),chunksize=4): p.stdin.write(b)
    p.stdin.close();p.wait();print(n,'frames')
