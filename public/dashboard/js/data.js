/* DEMO DATA. J = junctions, D = devices, C = intensity colours, P = page list, IC = nav icons.
   Replace with real API / ESP32 / database readings later. */
const J=[{k:"j1",x:150,y:120,v:184,i:"mod",s:"g",d:0},{k:"j2",x:330,y:120,v:312,i:"high",s:"g",d:1},{k:"j3",x:500,y:120,v:96,i:"low",s:"r",d:2},{k:"j4",x:150,y:250,v:421,i:"crit",s:"r",d:3},{k:"j5",x:330,y:250,v:207,i:"mod",s:"a",d:4}];
const D=[{id:"UP-01",st:"healthy",m:1,q:"-58 dBm"},{id:"UP-02",st:"healthy",m:3,q:"-71 dBm"},{id:"UP-03",st:"healthy",m:2,q:"-60 dBm"},{id:"UP-04",st:"offline",m:47,q:"—"},{id:"UP-05",st:"maint",m:12,q:"-80 dBm"}];
const C={low:"#1f9d84",mod:"#7aa62a",high:"#d98a0b",crit:"#cf4a35"},P=["overview","traffic","energy","devices","control","lighting","ai","reports","settings"],IC=["◉","▤","⚡","▣","⇆","☀","✦","▥","⚙"];
