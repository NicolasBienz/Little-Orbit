# hot.py file.js ... : turn the game's source files into something the open page can eval again (top-level functions and vars re-assigned)
import re,sys
out=[]
for f in sys.argv[1:]:
    s=open('/home/claude/little-orbit/src/js/'+f).read()
    s=re.sub(r'(?m)^function\*\s*(\w+)\(',r'\1=function*(',s);s=re.sub(r'(?m)^function (\w+)\(',r'\1=function(',s);s=re.sub(r'(?m)^var ','',s)
    # a function expression at top level needs its semicolon
    s=re.sub(r'(?m)^(\w+=function\*?\(.*\})$',r'\1;',s)
    out.append(s)
print("(()=>{try{\n"+"\n".join(out)+"\nreturn 'hot';}catch(e){return 'HOT '+e.stack;}})()")
