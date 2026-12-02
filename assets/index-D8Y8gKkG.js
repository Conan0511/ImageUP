var Ht=Object.defineProperty;var Vt=(C,F,p)=>F in C?Ht(C,F,{enumerable:!0,configurable:!0,writable:!0,value:p}):C[F]=p;var ke=(C,F,p)=>Vt(C,typeof F!="symbol"?F+"":F,p);import{c as it,g as Bt,r as K,j as y,R as Yt,a as Zt}from"./vendor-react-BY2fAu7-.js";(function(){const F=document.createElement("link").relList;if(F&&F.supports&&F.supports("modulepreload"))return;for(const g of document.querySelectorAll('link[rel="modulepreload"]'))f(g);new MutationObserver(g=>{for(const s of g)if(s.type==="childList")for(const l of s.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&f(l)}).observe(document,{childList:!0,subtree:!0});function p(g){const s={};return g.integrity&&(s.integrity=g.integrity),g.referrerPolicy&&(s.referrerPolicy=g.referrerPolicy),g.crossOrigin==="use-credentials"?s.credentials="include":g.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function f(g){if(g.ep)return;g.ep=!0;const s=p(g);fetch(g.href,s)}})();function at(C){throw new Error('Could not dynamically require "'+C+'". Please configure the dynamicRequireTargets or/and ignoreDynamicRequires option of @rollup/plugin-commonjs appropriately for this require call to work.')}var mt={exports:{}};/*!

JSZip v3.10.2 - A JavaScript class for generating and reading zip files
<http://stuartk.com/jszip>

(c) 2009-2016 Stuart Knightley <stuart [at] stuartk.com>
Dual licenced under the MIT license or GPLv3. See https://raw.github.com/Stuk/jszip/main/LICENSE.markdown.

JSZip uses the library pako released under the MIT license :
https://github.com/nodeca/pako/blob/main/LICENSE
*/var wt;function qt(){return wt||(wt=1,(function(C,F){(function(p){C.exports=p()})(function(){return(function p(f,g,s){function l(d,a){if(!g[d]){if(!f[d]){var m=typeof at=="function"&&at;if(!a&&m)return m(d,!0);if(n)return n(d,!0);var t=new Error("Cannot find module '"+d+"'");throw t.code="MODULE_NOT_FOUND",t}var e=g[d]={exports:{}};f[d][0].call(e.exports,function(i){var r=f[d][1][i];return l(r||i)},e,e.exports,p,f,g,s)}return g[d].exports}for(var n=typeof at=="function"&&at,u=0;u<s.length;u++)l(s[u]);return l})({1:[function(p,f,g){var s=p("./utils"),l=p("./support"),n="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";g.encode=function(u){for(var d,a,m,t,e,i,r,o=[],c=0,x=u.length,b=x,w=s.getTypeOf(u)!=="string";c<u.length;)b=x-c,m=w?(d=u[c++],a=c<x?u[c++]:0,c<x?u[c++]:0):(d=u.charCodeAt(c++),a=c<x?u.charCodeAt(c++):0,c<x?u.charCodeAt(c++):0),t=d>>2,e=(3&d)<<4|a>>4,i=1<b?(15&a)<<2|m>>6:64,r=2<b?63&m:64,o.push(n.charAt(t)+n.charAt(e)+n.charAt(i)+n.charAt(r));return o.join("")},g.decode=function(u){var d,a,m,t,e,i,r=0,o=0,c="data:";if(u.substr(0,c.length)===c)throw new Error("Invalid base64 input, it looks like a data url.");var x,b=3*(u=u.replace(/[^A-Za-z0-9+/=]/g,"")).length/4;if(u.charAt(u.length-1)===n.charAt(64)&&b--,u.charAt(u.length-2)===n.charAt(64)&&b--,b%1!=0)throw new Error("Invalid base64 input, bad content length.");for(x=l.uint8array?new Uint8Array(0|b):new Array(0|b);r<u.length;)d=n.indexOf(u.charAt(r++))<<2|(t=n.indexOf(u.charAt(r++)))>>4,a=(15&t)<<4|(e=n.indexOf(u.charAt(r++)))>>2,m=(3&e)<<6|(i=n.indexOf(u.charAt(r++))),x[o++]=d,e!==64&&(x[o++]=a),i!==64&&(x[o++]=m);return x}},{"./support":30,"./utils":32}],2:[function(p,f,g){var s=p("./external"),l=p("./stream/DataWorker"),n=p("./stream/Crc32Probe"),u=p("./stream/DataLengthProbe");function d(a,m,t,e,i){this.compressedSize=a,this.uncompressedSize=m,this.crc32=t,this.compression=e,this.compressedContent=i}d.prototype={getContentWorker:function(){var a=new l(s.Promise.resolve(this.compressedContent)).pipe(this.compression.uncompressWorker()).pipe(new u("data_length")),m=this;return a.on("end",function(){if(this.streamInfo.data_length!==m.uncompressedSize)throw new Error("Bug : uncompressed data size mismatch")}),a},getCompressedWorker:function(){return new l(s.Promise.resolve(this.compressedContent)).withStreamInfo("compressedSize",this.compressedSize).withStreamInfo("uncompressedSize",this.uncompressedSize).withStreamInfo("crc32",this.crc32).withStreamInfo("compression",this.compression)}},d.createWorkerFrom=function(a,m,t){return a.pipe(new n).pipe(new u("uncompressedSize")).pipe(m.compressWorker(t)).pipe(new u("compressedSize")).withStreamInfo("compression",m)},f.exports=d},{"./external":6,"./stream/Crc32Probe":25,"./stream/DataLengthProbe":26,"./stream/DataWorker":27}],3:[function(p,f,g){var s=p("./stream/GenericWorker");g.STORE={magic:"\0\0",compressWorker:function(){return new s("STORE compression")},uncompressWorker:function(){return new s("STORE decompression")}},g.DEFLATE=p("./flate")},{"./flate":7,"./stream/GenericWorker":28}],4:[function(p,f,g){var s=p("./utils"),l=(function(){for(var n,u=[],d=0;d<256;d++){n=d;for(var a=0;a<8;a++)n=1&n?3988292384^n>>>1:n>>>1;u[d]=n}return u})();f.exports=function(n,u){return n!==void 0&&n.length?s.getTypeOf(n)!=="string"?(function(d,a,m,t){var e=l,i=t+m;d^=-1;for(var r=t;r<i;r++)d=d>>>8^e[255&(d^a[r])];return-1^d})(0|u,n,n.length,0):(function(d,a,m,t){var e=l,i=t+m;d^=-1;for(var r=t;r<i;r++)d=d>>>8^e[255&(d^a.charCodeAt(r))];return-1^d})(0|u,n,n.length,0):0}},{"./utils":32}],5:[function(p,f,g){g.base64=!1,g.binary=!1,g.dir=!1,g.createFolders=!0,g.date=null,g.compression=null,g.compressionOptions=null,g.comment=null,g.unixPermissions=null,g.dosPermissions=null},{}],6:[function(p,f,g){var s=null;s=typeof Promise<"u"?Promise:p("lie"),f.exports={Promise:s}},{lie:37}],7:[function(p,f,g){var s=typeof Uint8Array<"u"&&typeof Uint16Array<"u"&&typeof Uint32Array<"u",l=p("pako"),n=p("./utils"),u=p("./stream/GenericWorker"),d=s?"uint8array":"array";function a(m,t){u.call(this,"FlateWorker/"+m),this._pako=null,this._pakoAction=m,this._pakoOptions=t,this.meta={}}g.magic="\b\0",n.inherits(a,u),a.prototype.processChunk=function(m){this.meta=m.meta,this._pako===null&&this._createPako(),this._pako.push(n.transformTo(d,m.data),!1)},a.prototype.flush=function(){u.prototype.flush.call(this),this._pako===null&&this._createPako(),this._pako.push([],!0)},a.prototype.cleanUp=function(){u.prototype.cleanUp.call(this),this._pako=null},a.prototype._createPako=function(){this._pako=new l[this._pakoAction]({raw:!0,level:this._pakoOptions.level||-1});var m=this;this._pako.onData=function(t){m.push({data:t,meta:m.meta})}},g.compressWorker=function(m){return new a("Deflate",m)},g.uncompressWorker=function(){return new a("Inflate",{})}},{"./stream/GenericWorker":28,"./utils":32,pako:38}],8:[function(p,f,g){function s(e,i){var r,o="";for(r=0;r<i;r++)o+=String.fromCharCode(255&e),e>>>=8;return o}function l(e,i,r,o,c,x){var b,w,T=e.file,L=e.compression,U=x!==d.utf8encode,R=n.transformTo("string",x(T.name)),S=n.transformTo("string",d.utf8encode(T.name)),M=T.comment,W=n.transformTo("string",x(M)),k=n.transformTo("string",d.utf8encode(M)),A=S.length!==T.name.length,v=k.length!==M.length,z="",ee="",G="",ae=T.dir,X=T.date,V={crc32:0,compressedSize:0,uncompressedSize:0};i&&!r||(V.crc32=e.crc32,V.compressedSize=e.compressedSize,V.uncompressedSize=e.uncompressedSize);var I=0;i&&(I|=8),U||!A&&!v||(I|=2048);var B=0,te=0;ae&&(B|=16),c==="UNIX"?(te=798,B|=(function(Y,oe){var ve=Y;return Y||(ve=oe?16893:33204),(65535&ve)<<16})(T.unixPermissions,ae)):(te=20,B|=(function(Y){return 63&(Y||0)})(T.dosPermissions)),b=X.getUTCHours(),b<<=6,b|=X.getUTCMinutes(),b<<=5,b|=X.getUTCSeconds()/2,w=X.getUTCFullYear()-1980,w<<=4,w|=X.getUTCMonth()+1,w<<=5,w|=X.getUTCDate(),A&&(ee=s(1,1)+s(a(R),4)+S,z+="up"+s(ee.length,2)+ee),v&&(G=s(1,1)+s(a(W),4)+k,z+="uc"+s(G.length,2)+G);var J="";return J+=`
\0`,J+=s(I,2),J+=L.magic,J+=s(b,2),J+=s(w,2),J+=s(V.crc32,4),J+=s(V.compressedSize,4),J+=s(V.uncompressedSize,4),J+=s(R.length,2),J+=s(z.length,2),{fileRecord:m.LOCAL_FILE_HEADER+J+R+z,dirRecord:m.CENTRAL_FILE_HEADER+s(te,2)+J+s(W.length,2)+"\0\0\0\0"+s(B,4)+s(o,4)+R+z+W}}var n=p("../utils"),u=p("../stream/GenericWorker"),d=p("../utf8"),a=p("../crc32"),m=p("../signature");function t(e,i,r,o){u.call(this,"ZipFileWorker"),this.bytesWritten=0,this.zipComment=i,this.zipPlatform=r,this.encodeFileName=o,this.streamFiles=e,this.accumulate=!1,this.contentBuffer=[],this.dirRecords=[],this.currentSourceOffset=0,this.entriesCount=0,this.currentFile=null,this._sources=[]}n.inherits(t,u),t.prototype.push=function(e){var i=e.meta.percent||0,r=this.entriesCount,o=this._sources.length;this.accumulate?this.contentBuffer.push(e):(this.bytesWritten+=e.data.length,u.prototype.push.call(this,{data:e.data,meta:{currentFile:this.currentFile,percent:r?(i+100*(r-o-1))/r:100}}))},t.prototype.openedSource=function(e){this.currentSourceOffset=this.bytesWritten,this.currentFile=e.file.name;var i=this.streamFiles&&!e.file.dir;if(i){var r=l(e,i,!1,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);this.push({data:r.fileRecord,meta:{percent:0}})}else this.accumulate=!0},t.prototype.closedSource=function(e){this.accumulate=!1;var i=this.streamFiles&&!e.file.dir,r=l(e,i,!0,this.currentSourceOffset,this.zipPlatform,this.encodeFileName);if(this.dirRecords.push(r.dirRecord),i)this.push({data:(function(o){return m.DATA_DESCRIPTOR+s(o.crc32,4)+s(o.compressedSize,4)+s(o.uncompressedSize,4)})(e),meta:{percent:100}});else for(this.push({data:r.fileRecord,meta:{percent:0}});this.contentBuffer.length;)this.push(this.contentBuffer.shift());this.currentFile=null},t.prototype.flush=function(){for(var e=this.bytesWritten,i=0;i<this.dirRecords.length;i++)this.push({data:this.dirRecords[i],meta:{percent:100}});var r=this.bytesWritten-e,o=(function(c,x,b,w,T){var L=n.transformTo("string",T(w));return m.CENTRAL_DIRECTORY_END+"\0\0\0\0"+s(c,2)+s(c,2)+s(x,4)+s(b,4)+s(L.length,2)+L})(this.dirRecords.length,r,e,this.zipComment,this.encodeFileName);this.push({data:o,meta:{percent:100}})},t.prototype.prepareNextSource=function(){this.previous=this._sources.shift(),this.openedSource(this.previous.streamInfo),this.isPaused?this.previous.pause():this.previous.resume()},t.prototype.registerPrevious=function(e){this._sources.push(e);var i=this;return e.on("data",function(r){i.processChunk(r)}),e.on("end",function(){i.closedSource(i.previous.streamInfo),i._sources.length?i.prepareNextSource():i.end()}),e.on("error",function(r){i.error(r)}),this},t.prototype.resume=function(){return!!u.prototype.resume.call(this)&&(!this.previous&&this._sources.length?(this.prepareNextSource(),!0):this.previous||this._sources.length||this.generatedError?void 0:(this.end(),!0))},t.prototype.error=function(e){var i=this._sources;if(!u.prototype.error.call(this,e))return!1;for(var r=0;r<i.length;r++)try{i[r].error(e)}catch{}return!0},t.prototype.lock=function(){u.prototype.lock.call(this);for(var e=this._sources,i=0;i<e.length;i++)e[i].lock()},f.exports=t},{"../crc32":4,"../signature":23,"../stream/GenericWorker":28,"../utf8":31,"../utils":32}],9:[function(p,f,g){var s=p("../compressions"),l=p("./ZipFileWorker");g.generateWorker=function(n,u,d){var a=new l(u.streamFiles,d,u.platform,u.encodeFileName),m=0;try{n.forEach(function(t,e){m++;var i=(function(x,b){var w=x||b,T=s[w];if(!T)throw new Error(w+" is not a valid compression method !");return T})(e.options.compression,u.compression),r=e.options.compressionOptions||u.compressionOptions||{},o=e.dir,c=e.date;e._compressWorker(i,r).withStreamInfo("file",{name:t,dir:o,date:c,comment:e.comment||"",unixPermissions:e.unixPermissions,dosPermissions:e.dosPermissions}).pipe(a)}),a.entriesCount=m}catch(t){a.error(t)}return a}},{"../compressions":3,"./ZipFileWorker":8}],10:[function(p,f,g){function s(){if(!(this instanceof s))return new s;if(arguments.length)throw new Error("The constructor with parameters has been removed in JSZip 3.0, please check the upgrade guide.");this.files=Object.create(null),this.comment=null,this.root="",this.clone=function(){var l=new s;for(var n in this)typeof this[n]!="function"&&(l[n]=this[n]);return l}}(s.prototype=p("./object")).loadAsync=p("./load"),s.support=p("./support"),s.defaults=p("./defaults"),s.version="3.10.2",s.loadAsync=function(l,n){return new s().loadAsync(l,n)},s.external=p("./external"),f.exports=s},{"./defaults":5,"./external":6,"./load":11,"./object":15,"./support":30}],11:[function(p,f,g){var s=p("./utils"),l=p("./external"),n=p("./utf8"),u=p("./zipEntries"),d=p("./stream/Crc32Probe"),a=p("./nodejsUtils");function m(t){return new l.Promise(function(e,i){var r=t.decompressed.getContentWorker().pipe(new d);r.on("error",function(o){i(o)}).on("end",function(){r.streamInfo.crc32!==t.decompressed.crc32?i(new Error("Corrupted zip : CRC32 mismatch")):e()}).resume()})}f.exports=function(t,e){var i=this;return e=s.extend(e||{},{base64:!1,checkCRC32:!1,optimizedBinaryString:!1,createFolders:!1,decodeFileName:n.utf8decode}),a.isNode&&a.isStream(t)?l.Promise.reject(new Error("JSZip can't accept a stream when loading a zip file.")):s.prepareContent("the loaded zip file",t,!0,e.optimizedBinaryString,e.base64).then(function(r){var o=new u(e);return o.load(r),o}).then(function(r){var o=[l.Promise.resolve(r)],c=r.files;if(e.checkCRC32)for(var x=0;x<c.length;x++)o.push(m(c[x]));return l.Promise.all(o)}).then(function(r){for(var o=r.shift(),c=o.files,x=0;x<c.length;x++){var b=c[x],w=b.fileNameStr,T=s.resolve(b.fileNameStr);i.file(T,b.decompressed,{binary:!0,optimizedBinaryString:!0,date:b.date,dir:b.dir,comment:b.fileCommentStr.length?b.fileCommentStr:null,unixPermissions:b.unixPermissions,dosPermissions:b.dosPermissions,createFolders:e.createFolders}),b.dir||(i.file(T).unsafeOriginalName=w)}return o.zipComment.length&&(i.comment=o.zipComment),i})}},{"./external":6,"./nodejsUtils":14,"./stream/Crc32Probe":25,"./utf8":31,"./utils":32,"./zipEntries":33}],12:[function(p,f,g){var s=p("../utils"),l=p("../stream/GenericWorker");function n(u,d){l.call(this,"Nodejs stream input adapter for "+u),this._upstreamEnded=!1,this._bindStream(d)}s.inherits(n,l),n.prototype._bindStream=function(u){var d=this;(this._stream=u).pause(),u.on("data",function(a){d.push({data:a,meta:{percent:0}})}).on("error",function(a){d.isPaused?this.generatedError=a:d.error(a)}).on("end",function(){d.isPaused?d._upstreamEnded=!0:d.end()})},n.prototype.pause=function(){return!!l.prototype.pause.call(this)&&(this._stream.pause(),!0)},n.prototype.resume=function(){return!!l.prototype.resume.call(this)&&(this._upstreamEnded?this.end():this._stream.resume(),!0)},f.exports=n},{"../stream/GenericWorker":28,"../utils":32}],13:[function(p,f,g){var s=p("readable-stream").Readable;function l(n,u,d){s.call(this,u),this._helper=n;var a=this;n.on("data",function(m,t){a.push(m)||a._helper.pause(),d&&d(t)}).on("error",function(m){a.emit("error",m)}).on("end",function(){a.push(null)})}p("../utils").inherits(l,s),l.prototype._read=function(){this._helper.resume()},f.exports=l},{"../utils":32,"readable-stream":16}],14:[function(p,f,g){f.exports={isNode:typeof Buffer<"u",newBufferFrom:function(s,l){if(Buffer.from&&Buffer.from!==Uint8Array.from)return Buffer.from(s,l);if(typeof s=="number")throw new Error('The "data" argument must not be a number');return new Buffer(s,l)},allocBuffer:function(s){if(Buffer.alloc)return Buffer.alloc(s);var l=new Buffer(s);return l.fill(0),l},isBuffer:function(s){return Buffer.isBuffer(s)},isStream:function(s){return s&&typeof s.on=="function"&&typeof s.pause=="function"&&typeof s.resume=="function"}}},{}],15:[function(p,f,g){function s(T,L,U){var R,S=n.getTypeOf(L),M=n.extend(U||{},a);M.date=M.date||new Date,M.compression!==null&&(M.compression=M.compression.toUpperCase()),typeof M.unixPermissions=="string"&&(M.unixPermissions=parseInt(M.unixPermissions,8)),M.unixPermissions&&16384&M.unixPermissions&&(M.dir=!0),M.dosPermissions&&16&M.dosPermissions&&(M.dir=!0),M.dir&&(T=c(T)),M.createFolders&&(R=o(T))&&x.call(this,R,!0);var W=S==="string"&&M.binary===!1&&M.base64===!1;U&&U.binary!==void 0||(M.binary=!W),(L instanceof m&&L.uncompressedSize===0||M.dir||!L||L.length===0)&&(M.base64=!1,M.binary=!0,L="",M.compression="STORE",S="string");var k=null;k=L instanceof m||L instanceof u?L:i.isNode&&i.isStream(L)?new r(T,L):n.prepareContent(T,L,M.binary,M.optimizedBinaryString,M.base64);var A=new t(T,k,M);this.files[T]=A}var l=p("./utf8"),n=p("./utils"),u=p("./stream/GenericWorker"),d=p("./stream/StreamHelper"),a=p("./defaults"),m=p("./compressedObject"),t=p("./zipObject"),e=p("./generate"),i=p("./nodejsUtils"),r=p("./nodejs/NodejsStreamInputAdapter"),o=function(T){T.slice(-1)==="/"&&(T=T.substring(0,T.length-1));var L=T.lastIndexOf("/");return 0<L?T.substring(0,L):""},c=function(T){return T.slice(-1)!=="/"&&(T+="/"),T},x=function(T,L){return L=L!==void 0?L:a.createFolders,T=c(T),this.files[T]||s.call(this,T,null,{dir:!0,createFolders:L}),this.files[T]};function b(T){return Object.prototype.toString.call(T)==="[object RegExp]"}var w={load:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},forEach:function(T){var L,U,R;for(L in this.files)R=this.files[L],(U=L.slice(this.root.length,L.length))&&L.slice(0,this.root.length)===this.root&&T(U,R)},filter:function(T){var L=[];return this.forEach(function(U,R){T(U,R)&&L.push(R)}),L},file:function(T,L,U){if(arguments.length!==1)return T=this.root+T,s.call(this,T,L,U),this;if(b(T)){var R=T;return this.filter(function(M,W){return!W.dir&&R.test(M)})}var S=this.files[this.root+T];return S&&!S.dir?S:null},folder:function(T){if(!T)return this;if(b(T))return this.filter(function(S,M){return M.dir&&T.test(S)});var L=this.root+T,U=x.call(this,L),R=this.clone();return R.root=U.name,R},remove:function(T){T=this.root+T;var L=this.files[T];if(L||(T.slice(-1)!=="/"&&(T+="/"),L=this.files[T]),L&&!L.dir)delete this.files[T];else for(var U=this.filter(function(S,M){return M.name.slice(0,T.length)===T}),R=0;R<U.length;R++)delete this.files[U[R].name];return this},generate:function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},generateInternalStream:function(T){var L,U={};try{if((U=n.extend(T||{},{streamFiles:!1,compression:"STORE",compressionOptions:null,type:"",platform:"DOS",comment:null,mimeType:"application/zip",encodeFileName:l.utf8encode})).type=U.type.toLowerCase(),U.compression=U.compression.toUpperCase(),U.type==="binarystring"&&(U.type="string"),!U.type)throw new Error("No output type specified.");n.checkSupport(U.type),U.platform!=="darwin"&&U.platform!=="freebsd"&&U.platform!=="linux"&&U.platform!=="sunos"||(U.platform="UNIX"),U.platform==="win32"&&(U.platform="DOS");var R=U.comment||this.comment||"";L=e.generateWorker(this,U,R)}catch(S){(L=new u("error")).error(S)}return new d(L,U.type||"string",U.mimeType)},generateAsync:function(T,L){return this.generateInternalStream(T).accumulate(L)},generateNodeStream:function(T,L){return(T=T||{}).type||(T.type="nodebuffer"),this.generateInternalStream(T).toNodejsStream(L)}};f.exports=w},{"./compressedObject":2,"./defaults":5,"./generate":9,"./nodejs/NodejsStreamInputAdapter":12,"./nodejsUtils":14,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31,"./utils":32,"./zipObject":35}],16:[function(p,f,g){f.exports=p("stream")},{stream:void 0}],17:[function(p,f,g){var s=p("./DataReader");function l(n){s.call(this,n);for(var u=0;u<this.data.length;u++)n[u]=255&n[u]}p("../utils").inherits(l,s),l.prototype.byteAt=function(n){return this.data[this.zero+n]},l.prototype.lastIndexOfSignature=function(n){for(var u=n.charCodeAt(0),d=n.charCodeAt(1),a=n.charCodeAt(2),m=n.charCodeAt(3),t=this.length-4;0<=t;--t)if(this.data[t]===u&&this.data[t+1]===d&&this.data[t+2]===a&&this.data[t+3]===m)return t-this.zero;return-1},l.prototype.readAndCheckSignature=function(n){var u=n.charCodeAt(0),d=n.charCodeAt(1),a=n.charCodeAt(2),m=n.charCodeAt(3),t=this.readData(4);return u===t[0]&&d===t[1]&&a===t[2]&&m===t[3]},l.prototype.readData=function(n){if(this.checkOffset(n),n===0)return[];var u=this.data.slice(this.zero+this.index,this.zero+this.index+n);return this.index+=n,u},f.exports=l},{"../utils":32,"./DataReader":18}],18:[function(p,f,g){var s=p("../utils");function l(n){this.data=n,this.length=n.length,this.index=0,this.zero=0}l.prototype={checkOffset:function(n){this.checkIndex(this.index+n)},checkIndex:function(n){if(this.length<this.zero+n||n<0)throw new Error("End of data reached (data length = "+this.length+", asked index = "+n+"). Corrupted zip ?")},setIndex:function(n){this.checkIndex(n),this.index=n},skip:function(n){this.setIndex(this.index+n)},byteAt:function(){},readInt:function(n){var u,d=0;for(this.checkOffset(n),u=this.index+n-1;u>=this.index;u--)d=(d<<8)+this.byteAt(u);return this.index+=n,d},readString:function(n){return s.transformTo("string",this.readData(n))},readData:function(){},lastIndexOfSignature:function(){},readAndCheckSignature:function(){},readDate:function(){var n=this.readInt(4);return new Date(Date.UTC(1980+(n>>25&127),(n>>21&15)-1,n>>16&31,n>>11&31,n>>5&63,(31&n)<<1))}},f.exports=l},{"../utils":32}],19:[function(p,f,g){var s=p("./Uint8ArrayReader");function l(n){s.call(this,n)}p("../utils").inherits(l,s),l.prototype.readData=function(n){this.checkOffset(n);var u=this.data.slice(this.zero+this.index,this.zero+this.index+n);return this.index+=n,u},f.exports=l},{"../utils":32,"./Uint8ArrayReader":21}],20:[function(p,f,g){var s=p("./DataReader");function l(n){s.call(this,n)}p("../utils").inherits(l,s),l.prototype.byteAt=function(n){return this.data.charCodeAt(this.zero+n)},l.prototype.lastIndexOfSignature=function(n){return this.data.lastIndexOf(n)-this.zero},l.prototype.readAndCheckSignature=function(n){return n===this.readData(4)},l.prototype.readData=function(n){this.checkOffset(n);var u=this.data.slice(this.zero+this.index,this.zero+this.index+n);return this.index+=n,u},f.exports=l},{"../utils":32,"./DataReader":18}],21:[function(p,f,g){var s=p("./ArrayReader");function l(n){s.call(this,n)}p("../utils").inherits(l,s),l.prototype.readData=function(n){if(this.checkOffset(n),n===0)return new Uint8Array(0);var u=this.data.subarray(this.zero+this.index,this.zero+this.index+n);return this.index+=n,u},f.exports=l},{"../utils":32,"./ArrayReader":17}],22:[function(p,f,g){var s=p("../utils"),l=p("../support"),n=p("./ArrayReader"),u=p("./StringReader"),d=p("./NodeBufferReader"),a=p("./Uint8ArrayReader");f.exports=function(m){var t=s.getTypeOf(m);return s.checkSupport(t),t!=="string"||l.uint8array?t==="nodebuffer"?new d(m):l.uint8array?new a(s.transformTo("uint8array",m)):new n(s.transformTo("array",m)):new u(m)}},{"../support":30,"../utils":32,"./ArrayReader":17,"./NodeBufferReader":19,"./StringReader":20,"./Uint8ArrayReader":21}],23:[function(p,f,g){g.LOCAL_FILE_HEADER="PK",g.CENTRAL_FILE_HEADER="PK",g.CENTRAL_DIRECTORY_END="PK",g.ZIP64_CENTRAL_DIRECTORY_LOCATOR="PK\x07",g.ZIP64_CENTRAL_DIRECTORY_END="PK",g.DATA_DESCRIPTOR="PK\x07\b"},{}],24:[function(p,f,g){var s=p("./GenericWorker"),l=p("../utils");function n(u){s.call(this,"ConvertWorker to "+u),this.destType=u}l.inherits(n,s),n.prototype.processChunk=function(u){this.push({data:l.transformTo(this.destType,u.data),meta:u.meta})},f.exports=n},{"../utils":32,"./GenericWorker":28}],25:[function(p,f,g){var s=p("./GenericWorker"),l=p("../crc32");function n(){s.call(this,"Crc32Probe"),this.withStreamInfo("crc32",0)}p("../utils").inherits(n,s),n.prototype.processChunk=function(u){this.streamInfo.crc32=l(u.data,this.streamInfo.crc32||0),this.push(u)},f.exports=n},{"../crc32":4,"../utils":32,"./GenericWorker":28}],26:[function(p,f,g){var s=p("../utils"),l=p("./GenericWorker");function n(u){l.call(this,"DataLengthProbe for "+u),this.propName=u,this.withStreamInfo(u,0)}s.inherits(n,l),n.prototype.processChunk=function(u){if(u){var d=this.streamInfo[this.propName]||0;this.streamInfo[this.propName]=d+u.data.length}l.prototype.processChunk.call(this,u)},f.exports=n},{"../utils":32,"./GenericWorker":28}],27:[function(p,f,g){var s=p("../utils"),l=p("./GenericWorker");function n(u){l.call(this,"DataWorker");var d=this;this.dataIsReady=!1,this.index=0,this.max=0,this.data=null,this.type="",this._tickScheduled=!1,u.then(function(a){d.dataIsReady=!0,d.data=a,d.max=a&&a.length||0,d.type=s.getTypeOf(a),d.isPaused||d._tickAndRepeat()},function(a){d.error(a)})}s.inherits(n,l),n.prototype.cleanUp=function(){l.prototype.cleanUp.call(this),this.data=null},n.prototype.resume=function(){return!!l.prototype.resume.call(this)&&(!this._tickScheduled&&this.dataIsReady&&(this._tickScheduled=!0,s.delay(this._tickAndRepeat,[],this)),!0)},n.prototype._tickAndRepeat=function(){this._tickScheduled=!1,this.isPaused||this.isFinished||(this._tick(),this.isFinished||(s.delay(this._tickAndRepeat,[],this),this._tickScheduled=!0))},n.prototype._tick=function(){if(this.isPaused||this.isFinished)return!1;var u=null,d=Math.min(this.max,this.index+16384);if(this.index>=this.max)return this.end();switch(this.type){case"string":u=this.data.substring(this.index,d);break;case"uint8array":u=this.data.subarray(this.index,d);break;case"array":case"nodebuffer":u=this.data.slice(this.index,d)}return this.index=d,this.push({data:u,meta:{percent:this.max?this.index/this.max*100:0}})},f.exports=n},{"../utils":32,"./GenericWorker":28}],28:[function(p,f,g){function s(l){this.name=l||"default",this.streamInfo={},this.generatedError=null,this.extraStreamInfo={},this.isPaused=!0,this.isFinished=!1,this.isLocked=!1,this._listeners={data:[],end:[],error:[]},this.previous=null}s.prototype={push:function(l){this.emit("data",l)},end:function(){if(this.isFinished)return!1;this.flush();try{this.emit("end"),this.cleanUp(),this.isFinished=!0}catch(l){this.emit("error",l)}return!0},error:function(l){return!this.isFinished&&(this.isPaused?this.generatedError=l:(this.isFinished=!0,this.emit("error",l),this.previous&&this.previous.error(l),this.cleanUp()),!0)},on:function(l,n){return this._listeners[l].push(n),this},cleanUp:function(){this.streamInfo=this.generatedError=this.extraStreamInfo=null,this._listeners=[]},emit:function(l,n){if(this._listeners[l])for(var u=0;u<this._listeners[l].length;u++)this._listeners[l][u].call(this,n)},pipe:function(l){return l.registerPrevious(this)},registerPrevious:function(l){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.streamInfo=l.streamInfo,this.mergeStreamInfo(),this.previous=l;var n=this;return l.on("data",function(u){n.processChunk(u)}),l.on("end",function(){n.end()}),l.on("error",function(u){n.error(u)}),this},pause:function(){return!this.isPaused&&!this.isFinished&&(this.isPaused=!0,this.previous&&this.previous.pause(),!0)},resume:function(){if(!this.isPaused||this.isFinished)return!1;var l=this.isPaused=!1;return this.generatedError&&(this.error(this.generatedError),l=!0),this.previous&&this.previous.resume(),!l},flush:function(){},processChunk:function(l){this.push(l)},withStreamInfo:function(l,n){return this.extraStreamInfo[l]=n,this.mergeStreamInfo(),this},mergeStreamInfo:function(){for(var l in this.extraStreamInfo)Object.prototype.hasOwnProperty.call(this.extraStreamInfo,l)&&(this.streamInfo[l]=this.extraStreamInfo[l])},lock:function(){if(this.isLocked)throw new Error("The stream '"+this+"' has already been used.");this.isLocked=!0,this.previous&&this.previous.lock()},toString:function(){var l="Worker "+this.name;return this.previous?this.previous+" -> "+l:l}},f.exports=s},{}],29:[function(p,f,g){var s=p("../utils"),l=p("./ConvertWorker"),n=p("./GenericWorker"),u=p("../base64"),d=p("../support"),a=p("../external"),m=null;if(d.nodestream)try{m=p("../nodejs/NodejsStreamOutputAdapter")}catch{}function t(i,r){return new a.Promise(function(o,c){var x=[],b=i._internalType,w=i._outputType,T=i._mimeType;i.on("data",function(L,U){x.push(L),r&&r(U)}).on("error",function(L){x=[],c(L)}).on("end",function(){try{var L=(function(U,R,S){switch(U){case"blob":return s.newBlob(s.transformTo("arraybuffer",R),S);case"base64":return u.encode(R);default:return s.transformTo(U,R)}})(w,(function(U,R){var S,M=0,W=null,k=0;for(S=0;S<R.length;S++)k+=R[S].length;switch(U){case"string":return R.join("");case"array":return Array.prototype.concat.apply([],R);case"uint8array":for(W=new Uint8Array(k),S=0;S<R.length;S++)W.set(R[S],M),M+=R[S].length;return W;case"nodebuffer":return Buffer.concat(R);default:throw new Error("concat : unsupported type '"+U+"'")}})(b,x),T);o(L)}catch(U){c(U)}x=[]}).resume()})}function e(i,r,o){var c=r;switch(r){case"blob":case"arraybuffer":c="uint8array";break;case"base64":c="string"}try{this._internalType=c,this._outputType=r,this._mimeType=o,s.checkSupport(c),this._worker=i.pipe(new l(c)),i.lock()}catch(x){this._worker=new n("error"),this._worker.error(x)}}e.prototype={accumulate:function(i){return t(this,i)},on:function(i,r){var o=this;return i==="data"?this._worker.on(i,function(c){r.call(o,c.data,c.meta)}):this._worker.on(i,function(){s.delay(r,arguments,o)}),this},resume:function(){return s.delay(this._worker.resume,[],this._worker),this},pause:function(){return this._worker.pause(),this},toNodejsStream:function(i){if(s.checkSupport("nodestream"),this._outputType!=="nodebuffer")throw new Error(this._outputType+" is not supported by this method");return new m(this,{objectMode:this._outputType!=="nodebuffer"},i)}},f.exports=e},{"../base64":1,"../external":6,"../nodejs/NodejsStreamOutputAdapter":13,"../support":30,"../utils":32,"./ConvertWorker":24,"./GenericWorker":28}],30:[function(p,f,g){if(g.base64=!0,g.array=!0,g.string=!0,g.arraybuffer=typeof ArrayBuffer<"u"&&typeof Uint8Array<"u",g.nodebuffer=typeof Buffer<"u",g.uint8array=typeof Uint8Array<"u",typeof ArrayBuffer>"u")g.blob=!1;else{var s=new ArrayBuffer(0);try{g.blob=new Blob([s],{type:"application/zip"}).size===0}catch{try{var l=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);l.append(s),g.blob=l.getBlob("application/zip").size===0}catch{g.blob=!1}}}try{g.nodestream=!!p("readable-stream").Readable}catch{g.nodestream=!1}},{"readable-stream":16}],31:[function(p,f,g){for(var s=p("./utils"),l=p("./support"),n=p("./nodejsUtils"),u=p("./stream/GenericWorker"),d=new Array(256),a=0;a<256;a++)d[a]=252<=a?6:248<=a?5:240<=a?4:224<=a?3:192<=a?2:1;d[254]=d[254]=1;function m(){u.call(this,"utf-8 decode"),this.leftOver=null}function t(){u.call(this,"utf-8 encode")}g.utf8encode=function(e){return l.nodebuffer?n.newBufferFrom(e,"utf-8"):(function(i){var r,o,c,x,b,w=i.length,T=0;for(x=0;x<w;x++)(64512&(o=i.charCodeAt(x)))==55296&&x+1<w&&(64512&(c=i.charCodeAt(x+1)))==56320&&(o=65536+(o-55296<<10)+(c-56320),x++),T+=o<128?1:o<2048?2:o<65536?3:4;for(r=l.uint8array?new Uint8Array(T):new Array(T),x=b=0;b<T;x++)(64512&(o=i.charCodeAt(x)))==55296&&x+1<w&&(64512&(c=i.charCodeAt(x+1)))==56320&&(o=65536+(o-55296<<10)+(c-56320),x++),o<128?r[b++]=o:(o<2048?r[b++]=192|o>>>6:(o<65536?r[b++]=224|o>>>12:(r[b++]=240|o>>>18,r[b++]=128|o>>>12&63),r[b++]=128|o>>>6&63),r[b++]=128|63&o);return r})(e)},g.utf8decode=function(e){return l.nodebuffer?s.transformTo("nodebuffer",e).toString("utf-8"):(function(i){var r,o,c,x,b=i.length,w=new Array(2*b);for(r=o=0;r<b;)if((c=i[r++])<128)w[o++]=c;else if(4<(x=d[c]))w[o++]=65533,r+=x-1;else{for(c&=x===2?31:x===3?15:7;1<x&&r<b;)c=c<<6|63&i[r++],x--;1<x?w[o++]=65533:c<65536?w[o++]=c:(c-=65536,w[o++]=55296|c>>10&1023,w[o++]=56320|1023&c)}return w.length!==o&&(w.subarray?w=w.subarray(0,o):w.length=o),s.applyFromCharCode(w)})(e=s.transformTo(l.uint8array?"uint8array":"array",e))},s.inherits(m,u),m.prototype.processChunk=function(e){var i=s.transformTo(l.uint8array?"uint8array":"array",e.data);if(this.leftOver&&this.leftOver.length){if(l.uint8array){var r=i;(i=new Uint8Array(r.length+this.leftOver.length)).set(this.leftOver,0),i.set(r,this.leftOver.length)}else i=this.leftOver.concat(i);this.leftOver=null}var o=(function(x,b){var w;for((b=b||x.length)>x.length&&(b=x.length),w=b-1;0<=w&&(192&x[w])==128;)w--;return w<0||w===0?b:w+d[x[w]]>b?w:b})(i),c=i;o!==i.length&&(l.uint8array?(c=i.subarray(0,o),this.leftOver=i.subarray(o,i.length)):(c=i.slice(0,o),this.leftOver=i.slice(o,i.length))),this.push({data:g.utf8decode(c),meta:e.meta})},m.prototype.flush=function(){this.leftOver&&this.leftOver.length&&(this.push({data:g.utf8decode(this.leftOver),meta:{}}),this.leftOver=null)},g.Utf8DecodeWorker=m,s.inherits(t,u),t.prototype.processChunk=function(e){this.push({data:g.utf8encode(e.data),meta:e.meta})},g.Utf8EncodeWorker=t},{"./nodejsUtils":14,"./stream/GenericWorker":28,"./support":30,"./utils":32}],32:[function(p,f,g){var s=p("./support"),l=p("./base64"),n=p("./nodejsUtils"),u=p("./external");function d(r){return r}function a(r,o){for(var c=0;c<r.length;++c)o[c]=255&r.charCodeAt(c);return o}p("setimmediate"),g.newBlob=function(r,o){g.checkSupport("blob");try{return new Blob([r],{type:o})}catch{try{var c=new(self.BlobBuilder||self.WebKitBlobBuilder||self.MozBlobBuilder||self.MSBlobBuilder);return c.append(r),c.getBlob(o)}catch{throw new Error("Bug : can't construct the Blob.")}}};var m={stringifyByChunk:function(r,o,c){var x=[],b=0,w=r.length;if(w<=c)return String.fromCharCode.apply(null,r);for(;b<w;)o==="array"||o==="nodebuffer"?x.push(String.fromCharCode.apply(null,r.slice(b,Math.min(b+c,w)))):x.push(String.fromCharCode.apply(null,r.subarray(b,Math.min(b+c,w)))),b+=c;return x.join("")},stringifyByChar:function(r){for(var o="",c=0;c<r.length;c++)o+=String.fromCharCode(r[c]);return o},applyCanBeUsed:{uint8array:(function(){try{return s.uint8array&&String.fromCharCode.apply(null,new Uint8Array(1)).length===1}catch{return!1}})(),nodebuffer:(function(){try{return s.nodebuffer&&String.fromCharCode.apply(null,n.allocBuffer(1)).length===1}catch{return!1}})()}};function t(r){var o=65536,c=g.getTypeOf(r),x=!0;if(c==="uint8array"?x=m.applyCanBeUsed.uint8array:c==="nodebuffer"&&(x=m.applyCanBeUsed.nodebuffer),x)for(;1<o;)try{return m.stringifyByChunk(r,c,o)}catch{o=Math.floor(o/2)}return m.stringifyByChar(r)}function e(r,o){for(var c=0;c<r.length;c++)o[c]=r[c];return o}g.applyFromCharCode=t;var i={};i.string={string:d,array:function(r){return a(r,new Array(r.length))},arraybuffer:function(r){return i.string.uint8array(r).buffer},uint8array:function(r){return a(r,new Uint8Array(r.length))},nodebuffer:function(r){return a(r,n.allocBuffer(r.length))}},i.array={string:t,array:d,arraybuffer:function(r){return new Uint8Array(r).buffer},uint8array:function(r){return new Uint8Array(r)},nodebuffer:function(r){return n.newBufferFrom(r)}},i.arraybuffer={string:function(r){return t(new Uint8Array(r))},array:function(r){return e(new Uint8Array(r),new Array(r.byteLength))},arraybuffer:d,uint8array:function(r){return new Uint8Array(r)},nodebuffer:function(r){return n.newBufferFrom(new Uint8Array(r))}},i.uint8array={string:t,array:function(r){return e(r,new Array(r.length))},arraybuffer:function(r){return r.buffer},uint8array:d,nodebuffer:function(r){return n.newBufferFrom(r)}},i.nodebuffer={string:t,array:function(r){return e(r,new Array(r.length))},arraybuffer:function(r){return i.nodebuffer.uint8array(r).buffer},uint8array:function(r){return e(r,new Uint8Array(r.length))},nodebuffer:d},g.transformTo=function(r,o){if(o=o||"",!r)return o;g.checkSupport(r);var c=g.getTypeOf(o);return i[c][r](o)},g.resolve=function(r){for(var o=r.split("/"),c=[],x=0;x<o.length;x++){var b=o[x];b==="."||b===""&&x!==0&&x!==o.length-1||(b===".."?c.pop():c.push(b))}return c.join("/")},g.getTypeOf=function(r){if(typeof r=="string")return"string";var o=Object.prototype.toString.call(r);return o==="[object Array]"?"array":s.nodebuffer&&n.isBuffer(r)?"nodebuffer":s.uint8array&&o==="[object Uint8Array]"?"uint8array":s.arraybuffer&&o==="[object ArrayBuffer]"?"arraybuffer":void 0},g.checkSupport=function(r){if(!s[r.toLowerCase()])throw new Error(r+" is not supported by this platform")},g.MAX_VALUE_16BITS=65535,g.MAX_VALUE_32BITS=-1,g.pretty=function(r){var o,c,x="";for(c=0;c<(r||"").length;c++)x+="\\x"+((o=r.charCodeAt(c))<16?"0":"")+o.toString(16).toUpperCase();return x},g.delay=function(r,o,c){setImmediate(function(){r.apply(c||null,o||[])})},g.inherits=function(r,o){function c(){}c.prototype=o.prototype,r.prototype=new c},g.extend=function(){var r,o,c={};for(r=0;r<arguments.length;r++)for(o in arguments[r])Object.prototype.hasOwnProperty.call(arguments[r],o)&&c[o]===void 0&&(c[o]=arguments[r][o]);return c},g.prepareContent=function(r,o,c,x,b){return u.Promise.resolve(o).then(function(w){return s.blob&&(w instanceof Blob||["[object File]","[object Blob]"].indexOf(Object.prototype.toString.call(w))!==-1)?Blob.prototype.arrayBuffer!==void 0?w.arrayBuffer():typeof FileReader<"u"?new u.Promise(function(T,L){var U=new FileReader;U.onload=function(R){T(R.target.result)},U.onerror=function(R){L(R.target.error)},U.readAsArrayBuffer(w)}):u.Promise.reject(new Error(r+" is a Blob, but we have no way of reading it.")):w}).then(function(w){var T=g.getTypeOf(w);return T?(T==="arraybuffer"?w=g.transformTo("uint8array",w):T==="string"&&(b?w=l.decode(w):c&&x!==!0&&(w=(function(L){return a(L,s.uint8array?new Uint8Array(L.length):new Array(L.length))})(w))),w):u.Promise.reject(new Error("Can't read the data of '"+r+"'. Is it in a supported JavaScript type (String, Blob, ArrayBuffer, etc) ?"))})}},{"./base64":1,"./external":6,"./nodejsUtils":14,"./support":30,setimmediate:54}],33:[function(p,f,g){var s=p("./reader/readerFor"),l=p("./utils"),n=p("./signature"),u=p("./zipEntry"),d=p("./support");function a(m){this.files=[],this.loadOptions=m}a.prototype={checkSignature:function(m){if(!this.reader.readAndCheckSignature(m)){this.reader.index-=4;var t=this.reader.readString(4);throw new Error("Corrupted zip or bug: unexpected signature ("+l.pretty(t)+", expected "+l.pretty(m)+")")}},isSignature:function(m,t){var e=this.reader.index;this.reader.setIndex(m);var i=this.reader.readString(4)===t;return this.reader.setIndex(e),i},readBlockEndOfCentral:function(){this.diskNumber=this.reader.readInt(2),this.diskWithCentralDirStart=this.reader.readInt(2),this.centralDirRecordsOnThisDisk=this.reader.readInt(2),this.centralDirRecords=this.reader.readInt(2),this.centralDirSize=this.reader.readInt(4),this.centralDirOffset=this.reader.readInt(4),this.zipCommentLength=this.reader.readInt(2);var m=this.reader.readData(this.zipCommentLength),t=d.uint8array?"uint8array":"array",e=l.transformTo(t,m);this.zipComment=this.loadOptions.decodeFileName(e)},readBlockZip64EndOfCentral:function(){this.zip64EndOfCentralSize=this.reader.readInt(8),this.reader.skip(4),this.diskNumber=this.reader.readInt(4),this.diskWithCentralDirStart=this.reader.readInt(4),this.centralDirRecordsOnThisDisk=this.reader.readInt(8),this.centralDirRecords=this.reader.readInt(8),this.centralDirSize=this.reader.readInt(8),this.centralDirOffset=this.reader.readInt(8),this.zip64ExtensibleData={};for(var m,t,e,i=this.zip64EndOfCentralSize-44;0<i;)m=this.reader.readInt(2),t=this.reader.readInt(4),e=this.reader.readData(t),this.zip64ExtensibleData[m]={id:m,length:t,value:e}},readBlockZip64EndOfCentralLocator:function(){if(this.diskWithZip64CentralDirStart=this.reader.readInt(4),this.relativeOffsetEndOfZip64CentralDir=this.reader.readInt(8),this.disksCount=this.reader.readInt(4),1<this.disksCount)throw new Error("Multi-volumes zip are not supported")},readLocalFiles:function(){var m,t;for(m=0;m<this.files.length;m++)t=this.files[m],this.reader.setIndex(t.localHeaderOffset),this.checkSignature(n.LOCAL_FILE_HEADER),t.readLocalPart(this.reader),t.handleUTF8(),t.processAttributes()},readCentralDir:function(){var m;for(this.reader.setIndex(this.centralDirOffset);this.reader.readAndCheckSignature(n.CENTRAL_FILE_HEADER);)(m=new u({zip64:this.zip64},this.loadOptions)).readCentralPart(this.reader),this.files.push(m);if(this.centralDirRecords!==this.files.length&&this.centralDirRecords!==0&&this.files.length===0)throw new Error("Corrupted zip or bug: expected "+this.centralDirRecords+" records in central dir, got "+this.files.length)},readEndOfCentral:function(){var m=this.reader.lastIndexOfSignature(n.CENTRAL_DIRECTORY_END);if(m<0)throw this.isSignature(0,n.LOCAL_FILE_HEADER)?new Error("Corrupted zip: can't find end of central directory"):new Error("Can't find end of central directory : is this a zip file ? If it is, see https://stuk.github.io/jszip/documentation/howto/read_zip.html");this.reader.setIndex(m);var t=m;if(this.checkSignature(n.CENTRAL_DIRECTORY_END),this.readBlockEndOfCentral(),this.diskNumber===l.MAX_VALUE_16BITS||this.diskWithCentralDirStart===l.MAX_VALUE_16BITS||this.centralDirRecordsOnThisDisk===l.MAX_VALUE_16BITS||this.centralDirRecords===l.MAX_VALUE_16BITS||this.centralDirSize===l.MAX_VALUE_32BITS||this.centralDirOffset===l.MAX_VALUE_32BITS){if(this.zip64=!0,(m=this.reader.lastIndexOfSignature(n.ZIP64_CENTRAL_DIRECTORY_LOCATOR))<0)throw new Error("Corrupted zip: can't find the ZIP64 end of central directory locator");if(this.reader.setIndex(m),this.checkSignature(n.ZIP64_CENTRAL_DIRECTORY_LOCATOR),this.readBlockZip64EndOfCentralLocator(),!this.isSignature(this.relativeOffsetEndOfZip64CentralDir,n.ZIP64_CENTRAL_DIRECTORY_END)&&(this.relativeOffsetEndOfZip64CentralDir=this.reader.lastIndexOfSignature(n.ZIP64_CENTRAL_DIRECTORY_END),this.relativeOffsetEndOfZip64CentralDir<0))throw new Error("Corrupted zip: can't find the ZIP64 end of central directory");this.reader.setIndex(this.relativeOffsetEndOfZip64CentralDir),this.checkSignature(n.ZIP64_CENTRAL_DIRECTORY_END),this.readBlockZip64EndOfCentral()}var e=this.centralDirOffset+this.centralDirSize;this.zip64&&(e+=20,e+=12+this.zip64EndOfCentralSize);var i=t-e;if(0<i)this.isSignature(t,n.CENTRAL_FILE_HEADER)||(this.reader.zero=i);else if(i<0)throw new Error("Corrupted zip: missing "+Math.abs(i)+" bytes.")},prepareReader:function(m){this.reader=s(m)},load:function(m){this.prepareReader(m),this.readEndOfCentral(),this.readCentralDir(),this.readLocalFiles()}},f.exports=a},{"./reader/readerFor":22,"./signature":23,"./support":30,"./utils":32,"./zipEntry":34}],34:[function(p,f,g){var s=p("./reader/readerFor"),l=p("./utils"),n=p("./compressedObject"),u=p("./crc32"),d=p("./utf8"),a=p("./compressions"),m=p("./support");function t(e,i){this.options=e,this.loadOptions=i}t.prototype={isEncrypted:function(){return(1&this.bitFlag)==1},useUTF8:function(){return(2048&this.bitFlag)==2048},readLocalPart:function(e){var i,r;if(e.skip(22),this.fileNameLength=e.readInt(2),r=e.readInt(2),this.fileName=e.readData(this.fileNameLength),e.skip(r),this.compressedSize===-1||this.uncompressedSize===-1)throw new Error("Bug or corrupted zip : didn't get enough information from the central directory (compressedSize === -1 || uncompressedSize === -1)");if((i=(function(o){for(var c in a)if(Object.prototype.hasOwnProperty.call(a,c)&&a[c].magic===o)return a[c];return null})(this.compressionMethod))===null)throw new Error("Corrupted zip : compression "+l.pretty(this.compressionMethod)+" unknown (inner file : "+l.transformTo("string",this.fileName)+")");this.decompressed=new n(this.compressedSize,this.uncompressedSize,this.crc32,i,e.readData(this.compressedSize))},readCentralPart:function(e){this.versionMadeBy=e.readInt(2),e.skip(2),this.bitFlag=e.readInt(2),this.compressionMethod=e.readString(2),this.date=e.readDate(),this.crc32=e.readInt(4),this.compressedSize=e.readInt(4),this.uncompressedSize=e.readInt(4);var i=e.readInt(2);if(this.extraFieldsLength=e.readInt(2),this.fileCommentLength=e.readInt(2),this.diskNumberStart=e.readInt(2),this.internalFileAttributes=e.readInt(2),this.externalFileAttributes=e.readInt(4),this.localHeaderOffset=e.readInt(4),this.isEncrypted())throw new Error("Encrypted zip are not supported");e.skip(i),this.readExtraFields(e),this.parseZIP64ExtraField(e),this.fileComment=e.readData(this.fileCommentLength)},processAttributes:function(){this.unixPermissions=null,this.dosPermissions=null;var e=this.versionMadeBy>>8;this.dir=!!(16&this.externalFileAttributes),e==0&&(this.dosPermissions=63&this.externalFileAttributes),e==3&&(this.unixPermissions=this.externalFileAttributes>>16&65535),this.dir||this.fileNameStr.slice(-1)!=="/"||(this.dir=!0)},parseZIP64ExtraField:function(){if(this.extraFields[1]){var e=s(this.extraFields[1].value);this.uncompressedSize===l.MAX_VALUE_32BITS&&(this.uncompressedSize=e.readInt(8)),this.compressedSize===l.MAX_VALUE_32BITS&&(this.compressedSize=e.readInt(8)),this.localHeaderOffset===l.MAX_VALUE_32BITS&&(this.localHeaderOffset=e.readInt(8)),this.diskNumberStart===l.MAX_VALUE_32BITS&&(this.diskNumberStart=e.readInt(4))}},readExtraFields:function(e){var i,r,o,c=e.index+this.extraFieldsLength;for(this.extraFields||(this.extraFields={});e.index+4<c;)i=e.readInt(2),r=e.readInt(2),o=e.readData(r),this.extraFields[i]={id:i,length:r,value:o};e.setIndex(c)},handleUTF8:function(){var e=m.uint8array?"uint8array":"array";if(this.useUTF8())this.fileNameStr=d.utf8decode(this.fileName),this.fileCommentStr=d.utf8decode(this.fileComment);else{var i=this.findExtraFieldUnicodePath();if(i!==null)this.fileNameStr=i;else{var r=l.transformTo(e,this.fileName);this.fileNameStr=this.loadOptions.decodeFileName(r)}var o=this.findExtraFieldUnicodeComment();if(o!==null)this.fileCommentStr=o;else{var c=l.transformTo(e,this.fileComment);this.fileCommentStr=this.loadOptions.decodeFileName(c)}}},findExtraFieldUnicodePath:function(){var e=this.extraFields[28789];if(e){var i=s(e.value);return i.readInt(1)!==1||u(this.fileName)!==i.readInt(4)?null:d.utf8decode(i.readData(e.length-5))}return null},findExtraFieldUnicodeComment:function(){var e=this.extraFields[25461];if(e){var i=s(e.value);return i.readInt(1)!==1||u(this.fileComment)!==i.readInt(4)?null:d.utf8decode(i.readData(e.length-5))}return null}},f.exports=t},{"./compressedObject":2,"./compressions":3,"./crc32":4,"./reader/readerFor":22,"./support":30,"./utf8":31,"./utils":32}],35:[function(p,f,g){function s(i,r,o){this.name=i,this.dir=o.dir,this.date=o.date,this.comment=o.comment,this.unixPermissions=o.unixPermissions,this.dosPermissions=o.dosPermissions,this._data=r,this._dataBinary=o.binary,this.options={compression:o.compression,compressionOptions:o.compressionOptions}}var l=p("./stream/StreamHelper"),n=p("./stream/DataWorker"),u=p("./utf8"),d=p("./compressedObject"),a=p("./stream/GenericWorker");s.prototype={internalStream:function(i){var r=null,o="string";try{if(!i)throw new Error("No output type specified.");var c=(o=i.toLowerCase())==="string"||o==="text";o!=="binarystring"&&o!=="text"||(o="string"),r=this._decompressWorker();var x=!this._dataBinary;x&&!c&&(r=r.pipe(new u.Utf8EncodeWorker)),!x&&c&&(r=r.pipe(new u.Utf8DecodeWorker))}catch(b){(r=new a("error")).error(b)}return new l(r,o,"")},async:function(i,r){return this.internalStream(i).accumulate(r)},nodeStream:function(i,r){return this.internalStream(i||"nodebuffer").toNodejsStream(r)},_compressWorker:function(i,r){if(this._data instanceof d&&this._data.compression.magic===i.magic)return this._data.getCompressedWorker();var o=this._decompressWorker();return this._dataBinary||(o=o.pipe(new u.Utf8EncodeWorker)),d.createWorkerFrom(o,i,r)},_decompressWorker:function(){return this._data instanceof d?this._data.getContentWorker():this._data instanceof a?this._data:new n(this._data)}};for(var m=["asText","asBinary","asNodeBuffer","asUint8Array","asArrayBuffer"],t=function(){throw new Error("This method has been removed in JSZip 3.0, please check the upgrade guide.")},e=0;e<m.length;e++)s.prototype[m[e]]=t;f.exports=s},{"./compressedObject":2,"./stream/DataWorker":27,"./stream/GenericWorker":28,"./stream/StreamHelper":29,"./utf8":31}],36:[function(p,f,g){(function(s){var l,n,u=s.MutationObserver||s.WebKitMutationObserver;if(u){var d=0,a=new u(i),m=s.document.createTextNode("");a.observe(m,{characterData:!0}),l=function(){m.data=d=++d%2}}else if(s.setImmediate||s.MessageChannel===void 0)l="document"in s&&"onreadystatechange"in s.document.createElement("script")?function(){var r=s.document.createElement("script");r.onreadystatechange=function(){i(),r.onreadystatechange=null,r.parentNode.removeChild(r),r=null},s.document.documentElement.appendChild(r)}:function(){setTimeout(i,0)};else{var t=new s.MessageChannel;t.port1.onmessage=i,l=function(){t.port2.postMessage(0)}}var e=[];function i(){var r,o;n=!0;for(var c=e.length;c;){for(o=e,e=[],r=-1;++r<c;)o[r]();c=e.length}n=!1}f.exports=function(r){e.push(r)!==1||n||l()}}).call(this,typeof it<"u"?it:typeof self<"u"?self:typeof window<"u"?window:{})},{}],37:[function(p,f,g){var s=p("immediate");function l(){}var n={},u=["REJECTED"],d=["FULFILLED"],a=["PENDING"];function m(c){if(typeof c!="function")throw new TypeError("resolver must be a function");this.state=a,this.queue=[],this.outcome=void 0,c!==l&&r(this,c)}function t(c,x,b){this.promise=c,typeof x=="function"&&(this.onFulfilled=x,this.callFulfilled=this.otherCallFulfilled),typeof b=="function"&&(this.onRejected=b,this.callRejected=this.otherCallRejected)}function e(c,x,b){s(function(){var w;try{w=x(b)}catch(T){return n.reject(c,T)}w===c?n.reject(c,new TypeError("Cannot resolve promise with itself")):n.resolve(c,w)})}function i(c){var x=c&&c.then;if(c&&(typeof c=="object"||typeof c=="function")&&typeof x=="function")return function(){x.apply(c,arguments)}}function r(c,x){var b=!1;function w(U){b||(b=!0,n.reject(c,U))}function T(U){b||(b=!0,n.resolve(c,U))}var L=o(function(){x(T,w)});L.status==="error"&&w(L.value)}function o(c,x){var b={};try{b.value=c(x),b.status="success"}catch(w){b.status="error",b.value=w}return b}(f.exports=m).prototype.finally=function(c){if(typeof c!="function")return this;var x=this.constructor;return this.then(function(b){return x.resolve(c()).then(function(){return b})},function(b){return x.resolve(c()).then(function(){throw b})})},m.prototype.catch=function(c){return this.then(null,c)},m.prototype.then=function(c,x){if(typeof c!="function"&&this.state===d||typeof x!="function"&&this.state===u)return this;var b=new this.constructor(l);return this.state!==a?e(b,this.state===d?c:x,this.outcome):this.queue.push(new t(b,c,x)),b},t.prototype.callFulfilled=function(c){n.resolve(this.promise,c)},t.prototype.otherCallFulfilled=function(c){e(this.promise,this.onFulfilled,c)},t.prototype.callRejected=function(c){n.reject(this.promise,c)},t.prototype.otherCallRejected=function(c){e(this.promise,this.onRejected,c)},n.resolve=function(c,x){var b=o(i,x);if(b.status==="error")return n.reject(c,b.value);var w=b.value;if(w)r(c,w);else{c.state=d,c.outcome=x;for(var T=-1,L=c.queue.length;++T<L;)c.queue[T].callFulfilled(x)}return c},n.reject=function(c,x){c.state=u,c.outcome=x;for(var b=-1,w=c.queue.length;++b<w;)c.queue[b].callRejected(x);return c},m.resolve=function(c){return c instanceof this?c:n.resolve(new this(l),c)},m.reject=function(c){var x=new this(l);return n.reject(x,c)},m.all=function(c){var x=this;if(Object.prototype.toString.call(c)!=="[object Array]")return this.reject(new TypeError("must be an array"));var b=c.length,w=!1;if(!b)return this.resolve([]);for(var T=new Array(b),L=0,U=-1,R=new this(l);++U<b;)S(c[U],U);return R;function S(M,W){x.resolve(M).then(function(k){T[W]=k,++L!==b||w||(w=!0,n.resolve(R,T))},function(k){w||(w=!0,n.reject(R,k))})}},m.race=function(c){var x=this;if(Object.prototype.toString.call(c)!=="[object Array]")return this.reject(new TypeError("must be an array"));var b=c.length,w=!1;if(!b)return this.resolve([]);for(var T=-1,L=new this(l);++T<b;)U=c[T],x.resolve(U).then(function(R){w||(w=!0,n.resolve(L,R))},function(R){w||(w=!0,n.reject(L,R))});var U;return L}},{immediate:36}],38:[function(p,f,g){var s={};(0,p("./lib/utils/common").assign)(s,p("./lib/deflate"),p("./lib/inflate"),p("./lib/zlib/constants")),f.exports=s},{"./lib/deflate":39,"./lib/inflate":40,"./lib/utils/common":41,"./lib/zlib/constants":44}],39:[function(p,f,g){var s=p("./zlib/deflate"),l=p("./utils/common"),n=p("./utils/strings"),u=p("./zlib/messages"),d=p("./zlib/zstream"),a=Object.prototype.toString,m=0,t=-1,e=0,i=8;function r(c){if(!(this instanceof r))return new r(c);this.options=l.assign({level:t,method:i,chunkSize:16384,windowBits:15,memLevel:8,strategy:e,to:""},c||{});var x=this.options;x.raw&&0<x.windowBits?x.windowBits=-x.windowBits:x.gzip&&0<x.windowBits&&x.windowBits<16&&(x.windowBits+=16),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new d,this.strm.avail_out=0;var b=s.deflateInit2(this.strm,x.level,x.method,x.windowBits,x.memLevel,x.strategy);if(b!==m)throw new Error(u[b]);if(x.header&&s.deflateSetHeader(this.strm,x.header),x.dictionary){var w;if(w=typeof x.dictionary=="string"?n.string2buf(x.dictionary):a.call(x.dictionary)==="[object ArrayBuffer]"?new Uint8Array(x.dictionary):x.dictionary,(b=s.deflateSetDictionary(this.strm,w))!==m)throw new Error(u[b]);this._dict_set=!0}}function o(c,x){var b=new r(x);if(b.push(c,!0),b.err)throw b.msg||u[b.err];return b.result}r.prototype.push=function(c,x){var b,w,T=this.strm,L=this.options.chunkSize;if(this.ended)return!1;w=x===~~x?x:x===!0?4:0,typeof c=="string"?T.input=n.string2buf(c):a.call(c)==="[object ArrayBuffer]"?T.input=new Uint8Array(c):T.input=c,T.next_in=0,T.avail_in=T.input.length;do{if(T.avail_out===0&&(T.output=new l.Buf8(L),T.next_out=0,T.avail_out=L),(b=s.deflate(T,w))!==1&&b!==m)return this.onEnd(b),!(this.ended=!0);T.avail_out!==0&&(T.avail_in!==0||w!==4&&w!==2)||(this.options.to==="string"?this.onData(n.buf2binstring(l.shrinkBuf(T.output,T.next_out))):this.onData(l.shrinkBuf(T.output,T.next_out)))}while((0<T.avail_in||T.avail_out===0)&&b!==1);return w===4?(b=s.deflateEnd(this.strm),this.onEnd(b),this.ended=!0,b===m):w!==2||(this.onEnd(m),!(T.avail_out=0))},r.prototype.onData=function(c){this.chunks.push(c)},r.prototype.onEnd=function(c){c===m&&(this.options.to==="string"?this.result=this.chunks.join(""):this.result=l.flattenChunks(this.chunks)),this.chunks=[],this.err=c,this.msg=this.strm.msg},g.Deflate=r,g.deflate=o,g.deflateRaw=function(c,x){return(x=x||{}).raw=!0,o(c,x)},g.gzip=function(c,x){return(x=x||{}).gzip=!0,o(c,x)}},{"./utils/common":41,"./utils/strings":42,"./zlib/deflate":46,"./zlib/messages":51,"./zlib/zstream":53}],40:[function(p,f,g){var s=p("./zlib/inflate"),l=p("./utils/common"),n=p("./utils/strings"),u=p("./zlib/constants"),d=p("./zlib/messages"),a=p("./zlib/zstream"),m=p("./zlib/gzheader"),t=Object.prototype.toString;function e(r){if(!(this instanceof e))return new e(r);this.options=l.assign({chunkSize:16384,windowBits:0,to:""},r||{});var o=this.options;o.raw&&0<=o.windowBits&&o.windowBits<16&&(o.windowBits=-o.windowBits,o.windowBits===0&&(o.windowBits=-15)),!(0<=o.windowBits&&o.windowBits<16)||r&&r.windowBits||(o.windowBits+=32),15<o.windowBits&&o.windowBits<48&&(15&o.windowBits)==0&&(o.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new a,this.strm.avail_out=0;var c=s.inflateInit2(this.strm,o.windowBits);if(c!==u.Z_OK)throw new Error(d[c]);this.header=new m,s.inflateGetHeader(this.strm,this.header)}function i(r,o){var c=new e(o);if(c.push(r,!0),c.err)throw c.msg||d[c.err];return c.result}e.prototype.push=function(r,o){var c,x,b,w,T,L,U=this.strm,R=this.options.chunkSize,S=this.options.dictionary,M=!1;if(this.ended)return!1;x=o===~~o?o:o===!0?u.Z_FINISH:u.Z_NO_FLUSH,typeof r=="string"?U.input=n.binstring2buf(r):t.call(r)==="[object ArrayBuffer]"?U.input=new Uint8Array(r):U.input=r,U.next_in=0,U.avail_in=U.input.length;do{if(U.avail_out===0&&(U.output=new l.Buf8(R),U.next_out=0,U.avail_out=R),(c=s.inflate(U,u.Z_NO_FLUSH))===u.Z_NEED_DICT&&S&&(L=typeof S=="string"?n.string2buf(S):t.call(S)==="[object ArrayBuffer]"?new Uint8Array(S):S,c=s.inflateSetDictionary(this.strm,L)),c===u.Z_BUF_ERROR&&M===!0&&(c=u.Z_OK,M=!1),c!==u.Z_STREAM_END&&c!==u.Z_OK)return this.onEnd(c),!(this.ended=!0);U.next_out&&(U.avail_out!==0&&c!==u.Z_STREAM_END&&(U.avail_in!==0||x!==u.Z_FINISH&&x!==u.Z_SYNC_FLUSH)||(this.options.to==="string"?(b=n.utf8border(U.output,U.next_out),w=U.next_out-b,T=n.buf2string(U.output,b),U.next_out=w,U.avail_out=R-w,w&&l.arraySet(U.output,U.output,b,w,0),this.onData(T)):this.onData(l.shrinkBuf(U.output,U.next_out)))),U.avail_in===0&&U.avail_out===0&&(M=!0)}while((0<U.avail_in||U.avail_out===0)&&c!==u.Z_STREAM_END);return c===u.Z_STREAM_END&&(x=u.Z_FINISH),x===u.Z_FINISH?(c=s.inflateEnd(this.strm),this.onEnd(c),this.ended=!0,c===u.Z_OK):x!==u.Z_SYNC_FLUSH||(this.onEnd(u.Z_OK),!(U.avail_out=0))},e.prototype.onData=function(r){this.chunks.push(r)},e.prototype.onEnd=function(r){r===u.Z_OK&&(this.options.to==="string"?this.result=this.chunks.join(""):this.result=l.flattenChunks(this.chunks)),this.chunks=[],this.err=r,this.msg=this.strm.msg},g.Inflate=e,g.inflate=i,g.inflateRaw=function(r,o){return(o=o||{}).raw=!0,i(r,o)},g.ungzip=i},{"./utils/common":41,"./utils/strings":42,"./zlib/constants":44,"./zlib/gzheader":47,"./zlib/inflate":49,"./zlib/messages":51,"./zlib/zstream":53}],41:[function(p,f,g){var s=typeof Uint8Array<"u"&&typeof Uint16Array<"u"&&typeof Int32Array<"u";g.assign=function(u){for(var d=Array.prototype.slice.call(arguments,1);d.length;){var a=d.shift();if(a){if(typeof a!="object")throw new TypeError(a+"must be non-object");for(var m in a)a.hasOwnProperty(m)&&(u[m]=a[m])}}return u},g.shrinkBuf=function(u,d){return u.length===d?u:u.subarray?u.subarray(0,d):(u.length=d,u)};var l={arraySet:function(u,d,a,m,t){if(d.subarray&&u.subarray)u.set(d.subarray(a,a+m),t);else for(var e=0;e<m;e++)u[t+e]=d[a+e]},flattenChunks:function(u){var d,a,m,t,e,i;for(d=m=0,a=u.length;d<a;d++)m+=u[d].length;for(i=new Uint8Array(m),d=t=0,a=u.length;d<a;d++)e=u[d],i.set(e,t),t+=e.length;return i}},n={arraySet:function(u,d,a,m,t){for(var e=0;e<m;e++)u[t+e]=d[a+e]},flattenChunks:function(u){return[].concat.apply([],u)}};g.setTyped=function(u){u?(g.Buf8=Uint8Array,g.Buf16=Uint16Array,g.Buf32=Int32Array,g.assign(g,l)):(g.Buf8=Array,g.Buf16=Array,g.Buf32=Array,g.assign(g,n))},g.setTyped(s)},{}],42:[function(p,f,g){var s=p("./common"),l=!0,n=!0;try{String.fromCharCode.apply(null,[0])}catch{l=!1}try{String.fromCharCode.apply(null,new Uint8Array(1))}catch{n=!1}for(var u=new s.Buf8(256),d=0;d<256;d++)u[d]=252<=d?6:248<=d?5:240<=d?4:224<=d?3:192<=d?2:1;function a(m,t){if(t<65537&&(m.subarray&&n||!m.subarray&&l))return String.fromCharCode.apply(null,s.shrinkBuf(m,t));for(var e="",i=0;i<t;i++)e+=String.fromCharCode(m[i]);return e}u[254]=u[254]=1,g.string2buf=function(m){var t,e,i,r,o,c=m.length,x=0;for(r=0;r<c;r++)(64512&(e=m.charCodeAt(r)))==55296&&r+1<c&&(64512&(i=m.charCodeAt(r+1)))==56320&&(e=65536+(e-55296<<10)+(i-56320),r++),x+=e<128?1:e<2048?2:e<65536?3:4;for(t=new s.Buf8(x),r=o=0;o<x;r++)(64512&(e=m.charCodeAt(r)))==55296&&r+1<c&&(64512&(i=m.charCodeAt(r+1)))==56320&&(e=65536+(e-55296<<10)+(i-56320),r++),e<128?t[o++]=e:(e<2048?t[o++]=192|e>>>6:(e<65536?t[o++]=224|e>>>12:(t[o++]=240|e>>>18,t[o++]=128|e>>>12&63),t[o++]=128|e>>>6&63),t[o++]=128|63&e);return t},g.buf2binstring=function(m){return a(m,m.length)},g.binstring2buf=function(m){for(var t=new s.Buf8(m.length),e=0,i=t.length;e<i;e++)t[e]=m.charCodeAt(e);return t},g.buf2string=function(m,t){var e,i,r,o,c=t||m.length,x=new Array(2*c);for(e=i=0;e<c;)if((r=m[e++])<128)x[i++]=r;else if(4<(o=u[r]))x[i++]=65533,e+=o-1;else{for(r&=o===2?31:o===3?15:7;1<o&&e<c;)r=r<<6|63&m[e++],o--;1<o?x[i++]=65533:r<65536?x[i++]=r:(r-=65536,x[i++]=55296|r>>10&1023,x[i++]=56320|1023&r)}return a(x,i)},g.utf8border=function(m,t){var e;for((t=t||m.length)>m.length&&(t=m.length),e=t-1;0<=e&&(192&m[e])==128;)e--;return e<0||e===0?t:e+u[m[e]]>t?e:t}},{"./common":41}],43:[function(p,f,g){f.exports=function(s,l,n,u){for(var d=65535&s|0,a=s>>>16&65535|0,m=0;n!==0;){for(n-=m=2e3<n?2e3:n;a=a+(d=d+l[u++]|0)|0,--m;);d%=65521,a%=65521}return d|a<<16|0}},{}],44:[function(p,f,g){f.exports={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8}},{}],45:[function(p,f,g){var s=(function(){for(var l,n=[],u=0;u<256;u++){l=u;for(var d=0;d<8;d++)l=1&l?3988292384^l>>>1:l>>>1;n[u]=l}return n})();f.exports=function(l,n,u,d){var a=s,m=d+u;l^=-1;for(var t=d;t<m;t++)l=l>>>8^a[255&(l^n[t])];return-1^l}},{}],46:[function(p,f,g){var s,l=p("../utils/common"),n=p("./trees"),u=p("./adler32"),d=p("./crc32"),a=p("./messages"),m=0,t=4,e=0,i=-2,r=-1,o=4,c=2,x=8,b=9,w=286,T=30,L=19,U=2*w+1,R=15,S=3,M=258,W=M+S+1,k=42,A=113,v=1,z=2,ee=3,G=4;function ae(h,j){return h.msg=a[j],j}function X(h){return(h<<1)-(4<h?9:0)}function V(h){for(var j=h.length;0<=--j;)h[j]=0}function I(h){var j=h.state,P=j.pending;P>h.avail_out&&(P=h.avail_out),P!==0&&(l.arraySet(h.output,j.pending_buf,j.pending_out,P,h.next_out),h.next_out+=P,j.pending_out+=P,h.total_out+=P,h.avail_out-=P,j.pending-=P,j.pending===0&&(j.pending_out=0))}function B(h,j){n._tr_flush_block(h,0<=h.block_start?h.block_start:-1,h.strstart-h.block_start,j),h.block_start=h.strstart,I(h.strm)}function te(h,j){h.pending_buf[h.pending++]=j}function J(h,j){h.pending_buf[h.pending++]=j>>>8&255,h.pending_buf[h.pending++]=255&j}function Y(h,j){var P,E,_=h.max_chain_length,D=h.strstart,$=h.prev_length,H=h.nice_match,N=h.strstart>h.w_size-W?h.strstart-(h.w_size-W):0,Z=h.window,re=h.w_mask,q=h.prev,ne=h.strstart+M,_e=Z[D+$-1],ce=Z[D+$];h.prev_length>=h.good_match&&(_>>=2),H>h.lookahead&&(H=h.lookahead);do if(Z[(P=j)+$]===ce&&Z[P+$-1]===_e&&Z[P]===Z[D]&&Z[++P]===Z[D+1]){D+=2,P++;do;while(Z[++D]===Z[++P]&&Z[++D]===Z[++P]&&Z[++D]===Z[++P]&&Z[++D]===Z[++P]&&Z[++D]===Z[++P]&&Z[++D]===Z[++P]&&Z[++D]===Z[++P]&&Z[++D]===Z[++P]&&D<ne);if(E=M-(ne-D),D=ne-M,$<E){if(h.match_start=j,H<=($=E))break;_e=Z[D+$-1],ce=Z[D+$]}}while((j=q[j&re])>N&&--_!=0);return $<=h.lookahead?$:h.lookahead}function oe(h){var j,P,E,_,D,$,H,N,Z,re,q=h.w_size;do{if(_=h.window_size-h.lookahead-h.strstart,h.strstart>=q+(q-W)){for(l.arraySet(h.window,h.window,q,q,0),h.match_start-=q,h.strstart-=q,h.block_start-=q,j=P=h.hash_size;E=h.head[--j],h.head[j]=q<=E?E-q:0,--P;);for(j=P=q;E=h.prev[--j],h.prev[j]=q<=E?E-q:0,--P;);_+=q}if(h.strm.avail_in===0)break;if($=h.strm,H=h.window,N=h.strstart+h.lookahead,Z=_,re=void 0,re=$.avail_in,Z<re&&(re=Z),P=re===0?0:($.avail_in-=re,l.arraySet(H,$.input,$.next_in,re,N),$.state.wrap===1?$.adler=u($.adler,H,re,N):$.state.wrap===2&&($.adler=d($.adler,H,re,N)),$.next_in+=re,$.total_in+=re,re),h.lookahead+=P,h.lookahead+h.insert>=S)for(D=h.strstart-h.insert,h.ins_h=h.window[D],h.ins_h=(h.ins_h<<h.hash_shift^h.window[D+1])&h.hash_mask;h.insert&&(h.ins_h=(h.ins_h<<h.hash_shift^h.window[D+S-1])&h.hash_mask,h.prev[D&h.w_mask]=h.head[h.ins_h],h.head[h.ins_h]=D,D++,h.insert--,!(h.lookahead+h.insert<S)););}while(h.lookahead<W&&h.strm.avail_in!==0)}function ve(h,j){for(var P,E;;){if(h.lookahead<W){if(oe(h),h.lookahead<W&&j===m)return v;if(h.lookahead===0)break}if(P=0,h.lookahead>=S&&(h.ins_h=(h.ins_h<<h.hash_shift^h.window[h.strstart+S-1])&h.hash_mask,P=h.prev[h.strstart&h.w_mask]=h.head[h.ins_h],h.head[h.ins_h]=h.strstart),P!==0&&h.strstart-P<=h.w_size-W&&(h.match_length=Y(h,P)),h.match_length>=S)if(E=n._tr_tally(h,h.strstart-h.match_start,h.match_length-S),h.lookahead-=h.match_length,h.match_length<=h.max_lazy_match&&h.lookahead>=S){for(h.match_length--;h.strstart++,h.ins_h=(h.ins_h<<h.hash_shift^h.window[h.strstart+S-1])&h.hash_mask,P=h.prev[h.strstart&h.w_mask]=h.head[h.ins_h],h.head[h.ins_h]=h.strstart,--h.match_length!=0;);h.strstart++}else h.strstart+=h.match_length,h.match_length=0,h.ins_h=h.window[h.strstart],h.ins_h=(h.ins_h<<h.hash_shift^h.window[h.strstart+1])&h.hash_mask;else E=n._tr_tally(h,0,h.window[h.strstart]),h.lookahead--,h.strstart++;if(E&&(B(h,!1),h.strm.avail_out===0))return v}return h.insert=h.strstart<S-1?h.strstart:S-1,j===t?(B(h,!0),h.strm.avail_out===0?ee:G):h.last_lit&&(B(h,!1),h.strm.avail_out===0)?v:z}function se(h,j){for(var P,E,_;;){if(h.lookahead<W){if(oe(h),h.lookahead<W&&j===m)return v;if(h.lookahead===0)break}if(P=0,h.lookahead>=S&&(h.ins_h=(h.ins_h<<h.hash_shift^h.window[h.strstart+S-1])&h.hash_mask,P=h.prev[h.strstart&h.w_mask]=h.head[h.ins_h],h.head[h.ins_h]=h.strstart),h.prev_length=h.match_length,h.prev_match=h.match_start,h.match_length=S-1,P!==0&&h.prev_length<h.max_lazy_match&&h.strstart-P<=h.w_size-W&&(h.match_length=Y(h,P),h.match_length<=5&&(h.strategy===1||h.match_length===S&&4096<h.strstart-h.match_start)&&(h.match_length=S-1)),h.prev_length>=S&&h.match_length<=h.prev_length){for(_=h.strstart+h.lookahead-S,E=n._tr_tally(h,h.strstart-1-h.prev_match,h.prev_length-S),h.lookahead-=h.prev_length-1,h.prev_length-=2;++h.strstart<=_&&(h.ins_h=(h.ins_h<<h.hash_shift^h.window[h.strstart+S-1])&h.hash_mask,P=h.prev[h.strstart&h.w_mask]=h.head[h.ins_h],h.head[h.ins_h]=h.strstart),--h.prev_length!=0;);if(h.match_available=0,h.match_length=S-1,h.strstart++,E&&(B(h,!1),h.strm.avail_out===0))return v}else if(h.match_available){if((E=n._tr_tally(h,0,h.window[h.strstart-1]))&&B(h,!1),h.strstart++,h.lookahead--,h.strm.avail_out===0)return v}else h.match_available=1,h.strstart++,h.lookahead--}return h.match_available&&(E=n._tr_tally(h,0,h.window[h.strstart-1]),h.match_available=0),h.insert=h.strstart<S-1?h.strstart:S-1,j===t?(B(h,!0),h.strm.avail_out===0?ee:G):h.last_lit&&(B(h,!1),h.strm.avail_out===0)?v:z}function he(h,j,P,E,_){this.good_length=h,this.max_lazy=j,this.nice_length=P,this.max_chain=E,this.func=_}function we(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=x,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new l.Buf16(2*U),this.dyn_dtree=new l.Buf16(2*(2*T+1)),this.bl_tree=new l.Buf16(2*(2*L+1)),V(this.dyn_ltree),V(this.dyn_dtree),V(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new l.Buf16(R+1),this.heap=new l.Buf16(2*w+1),V(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new l.Buf16(2*w+1),V(this.depth),this.l_buf=0,this.lit_bufsize=0,this.last_lit=0,this.d_buf=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}function ye(h){var j;return h&&h.state?(h.total_in=h.total_out=0,h.data_type=c,(j=h.state).pending=0,j.pending_out=0,j.wrap<0&&(j.wrap=-j.wrap),j.status=j.wrap?k:A,h.adler=j.wrap===2?0:1,j.last_flush=m,n._tr_init(j),e):ae(h,i)}function Re(h){var j=ye(h);return j===e&&(function(P){P.window_size=2*P.w_size,V(P.head),P.max_lazy_match=s[P.level].max_lazy,P.good_match=s[P.level].good_length,P.nice_match=s[P.level].nice_length,P.max_chain_length=s[P.level].max_chain,P.strstart=0,P.block_start=0,P.lookahead=0,P.insert=0,P.match_length=P.prev_length=S-1,P.match_available=0,P.ins_h=0})(h.state),j}function Ce(h,j,P,E,_,D){if(!h)return i;var $=1;if(j===r&&(j=6),E<0?($=0,E=-E):15<E&&($=2,E-=16),_<1||b<_||P!==x||E<8||15<E||j<0||9<j||D<0||o<D)return ae(h,i);E===8&&(E=9);var H=new we;return(h.state=H).strm=h,H.wrap=$,H.gzhead=null,H.w_bits=E,H.w_size=1<<H.w_bits,H.w_mask=H.w_size-1,H.hash_bits=_+7,H.hash_size=1<<H.hash_bits,H.hash_mask=H.hash_size-1,H.hash_shift=~~((H.hash_bits+S-1)/S),H.window=new l.Buf8(2*H.w_size),H.head=new l.Buf16(H.hash_size),H.prev=new l.Buf16(H.w_size),H.lit_bufsize=1<<_+6,H.pending_buf_size=4*H.lit_bufsize,H.pending_buf=new l.Buf8(H.pending_buf_size),H.d_buf=1*H.lit_bufsize,H.l_buf=3*H.lit_bufsize,H.level=j,H.strategy=D,H.method=P,Re(h)}s=[new he(0,0,0,0,function(h,j){var P=65535;for(P>h.pending_buf_size-5&&(P=h.pending_buf_size-5);;){if(h.lookahead<=1){if(oe(h),h.lookahead===0&&j===m)return v;if(h.lookahead===0)break}h.strstart+=h.lookahead,h.lookahead=0;var E=h.block_start+P;if((h.strstart===0||h.strstart>=E)&&(h.lookahead=h.strstart-E,h.strstart=E,B(h,!1),h.strm.avail_out===0)||h.strstart-h.block_start>=h.w_size-W&&(B(h,!1),h.strm.avail_out===0))return v}return h.insert=0,j===t?(B(h,!0),h.strm.avail_out===0?ee:G):(h.strstart>h.block_start&&(B(h,!1),h.strm.avail_out),v)}),new he(4,4,8,4,ve),new he(4,5,16,8,ve),new he(4,6,32,32,ve),new he(4,4,16,16,se),new he(8,16,32,32,se),new he(8,16,128,128,se),new he(8,32,128,256,se),new he(32,128,258,1024,se),new he(32,258,258,4096,se)],g.deflateInit=function(h,j){return Ce(h,j,x,15,8,0)},g.deflateInit2=Ce,g.deflateReset=Re,g.deflateResetKeep=ye,g.deflateSetHeader=function(h,j){return h&&h.state?h.state.wrap!==2?i:(h.state.gzhead=j,e):i},g.deflate=function(h,j){var P,E,_,D;if(!h||!h.state||5<j||j<0)return h?ae(h,i):i;if(E=h.state,!h.output||!h.input&&h.avail_in!==0||E.status===666&&j!==t)return ae(h,h.avail_out===0?-5:i);if(E.strm=h,P=E.last_flush,E.last_flush=j,E.status===k)if(E.wrap===2)h.adler=0,te(E,31),te(E,139),te(E,8),E.gzhead?(te(E,(E.gzhead.text?1:0)+(E.gzhead.hcrc?2:0)+(E.gzhead.extra?4:0)+(E.gzhead.name?8:0)+(E.gzhead.comment?16:0)),te(E,255&E.gzhead.time),te(E,E.gzhead.time>>8&255),te(E,E.gzhead.time>>16&255),te(E,E.gzhead.time>>24&255),te(E,E.level===9?2:2<=E.strategy||E.level<2?4:0),te(E,255&E.gzhead.os),E.gzhead.extra&&E.gzhead.extra.length&&(te(E,255&E.gzhead.extra.length),te(E,E.gzhead.extra.length>>8&255)),E.gzhead.hcrc&&(h.adler=d(h.adler,E.pending_buf,E.pending,0)),E.gzindex=0,E.status=69):(te(E,0),te(E,0),te(E,0),te(E,0),te(E,0),te(E,E.level===9?2:2<=E.strategy||E.level<2?4:0),te(E,3),E.status=A);else{var $=x+(E.w_bits-8<<4)<<8;$|=(2<=E.strategy||E.level<2?0:E.level<6?1:E.level===6?2:3)<<6,E.strstart!==0&&($|=32),$+=31-$%31,E.status=A,J(E,$),E.strstart!==0&&(J(E,h.adler>>>16),J(E,65535&h.adler)),h.adler=1}if(E.status===69)if(E.gzhead.extra){for(_=E.pending;E.gzindex<(65535&E.gzhead.extra.length)&&(E.pending!==E.pending_buf_size||(E.gzhead.hcrc&&E.pending>_&&(h.adler=d(h.adler,E.pending_buf,E.pending-_,_)),I(h),_=E.pending,E.pending!==E.pending_buf_size));)te(E,255&E.gzhead.extra[E.gzindex]),E.gzindex++;E.gzhead.hcrc&&E.pending>_&&(h.adler=d(h.adler,E.pending_buf,E.pending-_,_)),E.gzindex===E.gzhead.extra.length&&(E.gzindex=0,E.status=73)}else E.status=73;if(E.status===73)if(E.gzhead.name){_=E.pending;do{if(E.pending===E.pending_buf_size&&(E.gzhead.hcrc&&E.pending>_&&(h.adler=d(h.adler,E.pending_buf,E.pending-_,_)),I(h),_=E.pending,E.pending===E.pending_buf_size)){D=1;break}D=E.gzindex<E.gzhead.name.length?255&E.gzhead.name.charCodeAt(E.gzindex++):0,te(E,D)}while(D!==0);E.gzhead.hcrc&&E.pending>_&&(h.adler=d(h.adler,E.pending_buf,E.pending-_,_)),D===0&&(E.gzindex=0,E.status=91)}else E.status=91;if(E.status===91)if(E.gzhead.comment){_=E.pending;do{if(E.pending===E.pending_buf_size&&(E.gzhead.hcrc&&E.pending>_&&(h.adler=d(h.adler,E.pending_buf,E.pending-_,_)),I(h),_=E.pending,E.pending===E.pending_buf_size)){D=1;break}D=E.gzindex<E.gzhead.comment.length?255&E.gzhead.comment.charCodeAt(E.gzindex++):0,te(E,D)}while(D!==0);E.gzhead.hcrc&&E.pending>_&&(h.adler=d(h.adler,E.pending_buf,E.pending-_,_)),D===0&&(E.status=103)}else E.status=103;if(E.status===103&&(E.gzhead.hcrc?(E.pending+2>E.pending_buf_size&&I(h),E.pending+2<=E.pending_buf_size&&(te(E,255&h.adler),te(E,h.adler>>8&255),h.adler=0,E.status=A)):E.status=A),E.pending!==0){if(I(h),h.avail_out===0)return E.last_flush=-1,e}else if(h.avail_in===0&&X(j)<=X(P)&&j!==t)return ae(h,-5);if(E.status===666&&h.avail_in!==0)return ae(h,-5);if(h.avail_in!==0||E.lookahead!==0||j!==m&&E.status!==666){var H=E.strategy===2?(function(N,Z){for(var re;;){if(N.lookahead===0&&(oe(N),N.lookahead===0)){if(Z===m)return v;break}if(N.match_length=0,re=n._tr_tally(N,0,N.window[N.strstart]),N.lookahead--,N.strstart++,re&&(B(N,!1),N.strm.avail_out===0))return v}return N.insert=0,Z===t?(B(N,!0),N.strm.avail_out===0?ee:G):N.last_lit&&(B(N,!1),N.strm.avail_out===0)?v:z})(E,j):E.strategy===3?(function(N,Z){for(var re,q,ne,_e,ce=N.window;;){if(N.lookahead<=M){if(oe(N),N.lookahead<=M&&Z===m)return v;if(N.lookahead===0)break}if(N.match_length=0,N.lookahead>=S&&0<N.strstart&&(q=ce[ne=N.strstart-1])===ce[++ne]&&q===ce[++ne]&&q===ce[++ne]){_e=N.strstart+M;do;while(q===ce[++ne]&&q===ce[++ne]&&q===ce[++ne]&&q===ce[++ne]&&q===ce[++ne]&&q===ce[++ne]&&q===ce[++ne]&&q===ce[++ne]&&ne<_e);N.match_length=M-(_e-ne),N.match_length>N.lookahead&&(N.match_length=N.lookahead)}if(N.match_length>=S?(re=n._tr_tally(N,1,N.match_length-S),N.lookahead-=N.match_length,N.strstart+=N.match_length,N.match_length=0):(re=n._tr_tally(N,0,N.window[N.strstart]),N.lookahead--,N.strstart++),re&&(B(N,!1),N.strm.avail_out===0))return v}return N.insert=0,Z===t?(B(N,!0),N.strm.avail_out===0?ee:G):N.last_lit&&(B(N,!1),N.strm.avail_out===0)?v:z})(E,j):s[E.level].func(E,j);if(H!==ee&&H!==G||(E.status=666),H===v||H===ee)return h.avail_out===0&&(E.last_flush=-1),e;if(H===z&&(j===1?n._tr_align(E):j!==5&&(n._tr_stored_block(E,0,0,!1),j===3&&(V(E.head),E.lookahead===0&&(E.strstart=0,E.block_start=0,E.insert=0))),I(h),h.avail_out===0))return E.last_flush=-1,e}return j!==t?e:E.wrap<=0?1:(E.wrap===2?(te(E,255&h.adler),te(E,h.adler>>8&255),te(E,h.adler>>16&255),te(E,h.adler>>24&255),te(E,255&h.total_in),te(E,h.total_in>>8&255),te(E,h.total_in>>16&255),te(E,h.total_in>>24&255)):(J(E,h.adler>>>16),J(E,65535&h.adler)),I(h),0<E.wrap&&(E.wrap=-E.wrap),E.pending!==0?e:1)},g.deflateEnd=function(h){var j;return h&&h.state?(j=h.state.status)!==k&&j!==69&&j!==73&&j!==91&&j!==103&&j!==A&&j!==666?ae(h,i):(h.state=null,j===A?ae(h,-3):e):i},g.deflateSetDictionary=function(h,j){var P,E,_,D,$,H,N,Z,re=j.length;if(!h||!h.state||(D=(P=h.state).wrap)===2||D===1&&P.status!==k||P.lookahead)return i;for(D===1&&(h.adler=u(h.adler,j,re,0)),P.wrap=0,re>=P.w_size&&(D===0&&(V(P.head),P.strstart=0,P.block_start=0,P.insert=0),Z=new l.Buf8(P.w_size),l.arraySet(Z,j,re-P.w_size,P.w_size,0),j=Z,re=P.w_size),$=h.avail_in,H=h.next_in,N=h.input,h.avail_in=re,h.next_in=0,h.input=j,oe(P);P.lookahead>=S;){for(E=P.strstart,_=P.lookahead-(S-1);P.ins_h=(P.ins_h<<P.hash_shift^P.window[E+S-1])&P.hash_mask,P.prev[E&P.w_mask]=P.head[P.ins_h],P.head[P.ins_h]=E,E++,--_;);P.strstart=E,P.lookahead=S-1,oe(P)}return P.strstart+=P.lookahead,P.block_start=P.strstart,P.insert=P.lookahead,P.lookahead=0,P.match_length=P.prev_length=S-1,P.match_available=0,h.next_in=H,h.input=N,h.avail_in=$,P.wrap=D,e},g.deflateInfo="pako deflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./messages":51,"./trees":52}],47:[function(p,f,g){f.exports=function(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}},{}],48:[function(p,f,g){f.exports=function(s,l){var n,u,d,a,m,t,e,i,r,o,c,x,b,w,T,L,U,R,S,M,W,k,A,v,z;n=s.state,u=s.next_in,v=s.input,d=u+(s.avail_in-5),a=s.next_out,z=s.output,m=a-(l-s.avail_out),t=a+(s.avail_out-257),e=n.dmax,i=n.wsize,r=n.whave,o=n.wnext,c=n.window,x=n.hold,b=n.bits,w=n.lencode,T=n.distcode,L=(1<<n.lenbits)-1,U=(1<<n.distbits)-1;e:do{b<15&&(x+=v[u++]<<b,b+=8,x+=v[u++]<<b,b+=8),R=w[x&L];t:for(;;){if(x>>>=S=R>>>24,b-=S,(S=R>>>16&255)===0)z[a++]=65535&R;else{if(!(16&S)){if((64&S)==0){R=w[(65535&R)+(x&(1<<S)-1)];continue t}if(32&S){n.mode=12;break e}s.msg="invalid literal/length code",n.mode=30;break e}M=65535&R,(S&=15)&&(b<S&&(x+=v[u++]<<b,b+=8),M+=x&(1<<S)-1,x>>>=S,b-=S),b<15&&(x+=v[u++]<<b,b+=8,x+=v[u++]<<b,b+=8),R=T[x&U];r:for(;;){if(x>>>=S=R>>>24,b-=S,!(16&(S=R>>>16&255))){if((64&S)==0){R=T[(65535&R)+(x&(1<<S)-1)];continue r}s.msg="invalid distance code",n.mode=30;break e}if(W=65535&R,b<(S&=15)&&(x+=v[u++]<<b,(b+=8)<S&&(x+=v[u++]<<b,b+=8)),e<(W+=x&(1<<S)-1)){s.msg="invalid distance too far back",n.mode=30;break e}if(x>>>=S,b-=S,(S=a-m)<W){if(r<(S=W-S)&&n.sane){s.msg="invalid distance too far back",n.mode=30;break e}if(A=c,(k=0)===o){if(k+=i-S,S<M){for(M-=S;z[a++]=c[k++],--S;);k=a-W,A=z}}else if(o<S){if(k+=i+o-S,(S-=o)<M){for(M-=S;z[a++]=c[k++],--S;);if(k=0,o<M){for(M-=S=o;z[a++]=c[k++],--S;);k=a-W,A=z}}}else if(k+=o-S,S<M){for(M-=S;z[a++]=c[k++],--S;);k=a-W,A=z}for(;2<M;)z[a++]=A[k++],z[a++]=A[k++],z[a++]=A[k++],M-=3;M&&(z[a++]=A[k++],1<M&&(z[a++]=A[k++]))}else{for(k=a-W;z[a++]=z[k++],z[a++]=z[k++],z[a++]=z[k++],2<(M-=3););M&&(z[a++]=z[k++],1<M&&(z[a++]=z[k++]))}break}}break}}while(u<d&&a<t);u-=M=b>>3,x&=(1<<(b-=M<<3))-1,s.next_in=u,s.next_out=a,s.avail_in=u<d?d-u+5:5-(u-d),s.avail_out=a<t?t-a+257:257-(a-t),n.hold=x,n.bits=b}},{}],49:[function(p,f,g){var s=p("../utils/common"),l=p("./adler32"),n=p("./crc32"),u=p("./inffast"),d=p("./inftrees"),a=1,m=2,t=0,e=-2,i=1,r=852,o=592;function c(k){return(k>>>24&255)+(k>>>8&65280)+((65280&k)<<8)+((255&k)<<24)}function x(){this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new s.Buf16(320),this.work=new s.Buf16(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}function b(k){var A;return k&&k.state?(A=k.state,k.total_in=k.total_out=A.total=0,k.msg="",A.wrap&&(k.adler=1&A.wrap),A.mode=i,A.last=0,A.havedict=0,A.dmax=32768,A.head=null,A.hold=0,A.bits=0,A.lencode=A.lendyn=new s.Buf32(r),A.distcode=A.distdyn=new s.Buf32(o),A.sane=1,A.back=-1,t):e}function w(k){var A;return k&&k.state?((A=k.state).wsize=0,A.whave=0,A.wnext=0,b(k)):e}function T(k,A){var v,z;return k&&k.state?(z=k.state,A<0?(v=0,A=-A):(v=1+(A>>4),A<48&&(A&=15)),A&&(A<8||15<A)?e:(z.window!==null&&z.wbits!==A&&(z.window=null),z.wrap=v,z.wbits=A,w(k))):e}function L(k,A){var v,z;return k?(z=new x,(k.state=z).window=null,(v=T(k,A))!==t&&(k.state=null),v):e}var U,R,S=!0;function M(k){if(S){var A;for(U=new s.Buf32(512),R=new s.Buf32(32),A=0;A<144;)k.lens[A++]=8;for(;A<256;)k.lens[A++]=9;for(;A<280;)k.lens[A++]=7;for(;A<288;)k.lens[A++]=8;for(d(a,k.lens,0,288,U,0,k.work,{bits:9}),A=0;A<32;)k.lens[A++]=5;d(m,k.lens,0,32,R,0,k.work,{bits:5}),S=!1}k.lencode=U,k.lenbits=9,k.distcode=R,k.distbits=5}function W(k,A,v,z){var ee,G=k.state;return G.window===null&&(G.wsize=1<<G.wbits,G.wnext=0,G.whave=0,G.window=new s.Buf8(G.wsize)),z>=G.wsize?(s.arraySet(G.window,A,v-G.wsize,G.wsize,0),G.wnext=0,G.whave=G.wsize):(z<(ee=G.wsize-G.wnext)&&(ee=z),s.arraySet(G.window,A,v-z,ee,G.wnext),(z-=ee)?(s.arraySet(G.window,A,v-z,z,0),G.wnext=z,G.whave=G.wsize):(G.wnext+=ee,G.wnext===G.wsize&&(G.wnext=0),G.whave<G.wsize&&(G.whave+=ee))),0}g.inflateReset=w,g.inflateReset2=T,g.inflateResetKeep=b,g.inflateInit=function(k){return L(k,15)},g.inflateInit2=L,g.inflate=function(k,A){var v,z,ee,G,ae,X,V,I,B,te,J,Y,oe,ve,se,he,we,ye,Re,Ce,h,j,P,E,_=0,D=new s.Buf8(4),$=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];if(!k||!k.state||!k.output||!k.input&&k.avail_in!==0)return e;(v=k.state).mode===12&&(v.mode=13),ae=k.next_out,ee=k.output,V=k.avail_out,G=k.next_in,z=k.input,X=k.avail_in,I=v.hold,B=v.bits,te=X,J=V,j=t;e:for(;;)switch(v.mode){case i:if(v.wrap===0){v.mode=13;break}for(;B<16;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}if(2&v.wrap&&I===35615){D[v.check=0]=255&I,D[1]=I>>>8&255,v.check=n(v.check,D,2,0),B=I=0,v.mode=2;break}if(v.flags=0,v.head&&(v.head.done=!1),!(1&v.wrap)||(((255&I)<<8)+(I>>8))%31){k.msg="incorrect header check",v.mode=30;break}if((15&I)!=8){k.msg="unknown compression method",v.mode=30;break}if(B-=4,h=8+(15&(I>>>=4)),v.wbits===0)v.wbits=h;else if(h>v.wbits){k.msg="invalid window size",v.mode=30;break}v.dmax=1<<h,k.adler=v.check=1,v.mode=512&I?10:12,B=I=0;break;case 2:for(;B<16;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}if(v.flags=I,(255&v.flags)!=8){k.msg="unknown compression method",v.mode=30;break}if(57344&v.flags){k.msg="unknown header flags set",v.mode=30;break}v.head&&(v.head.text=I>>8&1),512&v.flags&&(D[0]=255&I,D[1]=I>>>8&255,v.check=n(v.check,D,2,0)),B=I=0,v.mode=3;case 3:for(;B<32;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}v.head&&(v.head.time=I),512&v.flags&&(D[0]=255&I,D[1]=I>>>8&255,D[2]=I>>>16&255,D[3]=I>>>24&255,v.check=n(v.check,D,4,0)),B=I=0,v.mode=4;case 4:for(;B<16;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}v.head&&(v.head.xflags=255&I,v.head.os=I>>8),512&v.flags&&(D[0]=255&I,D[1]=I>>>8&255,v.check=n(v.check,D,2,0)),B=I=0,v.mode=5;case 5:if(1024&v.flags){for(;B<16;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}v.length=I,v.head&&(v.head.extra_len=I),512&v.flags&&(D[0]=255&I,D[1]=I>>>8&255,v.check=n(v.check,D,2,0)),B=I=0}else v.head&&(v.head.extra=null);v.mode=6;case 6:if(1024&v.flags&&(X<(Y=v.length)&&(Y=X),Y&&(v.head&&(h=v.head.extra_len-v.length,v.head.extra||(v.head.extra=new Array(v.head.extra_len)),s.arraySet(v.head.extra,z,G,Y,h)),512&v.flags&&(v.check=n(v.check,z,Y,G)),X-=Y,G+=Y,v.length-=Y),v.length))break e;v.length=0,v.mode=7;case 7:if(2048&v.flags){if(X===0)break e;for(Y=0;h=z[G+Y++],v.head&&h&&v.length<65536&&(v.head.name+=String.fromCharCode(h)),h&&Y<X;);if(512&v.flags&&(v.check=n(v.check,z,Y,G)),X-=Y,G+=Y,h)break e}else v.head&&(v.head.name=null);v.length=0,v.mode=8;case 8:if(4096&v.flags){if(X===0)break e;for(Y=0;h=z[G+Y++],v.head&&h&&v.length<65536&&(v.head.comment+=String.fromCharCode(h)),h&&Y<X;);if(512&v.flags&&(v.check=n(v.check,z,Y,G)),X-=Y,G+=Y,h)break e}else v.head&&(v.head.comment=null);v.mode=9;case 9:if(512&v.flags){for(;B<16;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}if(I!==(65535&v.check)){k.msg="header crc mismatch",v.mode=30;break}B=I=0}v.head&&(v.head.hcrc=v.flags>>9&1,v.head.done=!0),k.adler=v.check=0,v.mode=12;break;case 10:for(;B<32;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}k.adler=v.check=c(I),B=I=0,v.mode=11;case 11:if(v.havedict===0)return k.next_out=ae,k.avail_out=V,k.next_in=G,k.avail_in=X,v.hold=I,v.bits=B,2;k.adler=v.check=1,v.mode=12;case 12:if(A===5||A===6)break e;case 13:if(v.last){I>>>=7&B,B-=7&B,v.mode=27;break}for(;B<3;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}switch(v.last=1&I,B-=1,3&(I>>>=1)){case 0:v.mode=14;break;case 1:if(M(v),v.mode=20,A!==6)break;I>>>=2,B-=2;break e;case 2:v.mode=17;break;case 3:k.msg="invalid block type",v.mode=30}I>>>=2,B-=2;break;case 14:for(I>>>=7&B,B-=7&B;B<32;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}if((65535&I)!=(I>>>16^65535)){k.msg="invalid stored block lengths",v.mode=30;break}if(v.length=65535&I,B=I=0,v.mode=15,A===6)break e;case 15:v.mode=16;case 16:if(Y=v.length){if(X<Y&&(Y=X),V<Y&&(Y=V),Y===0)break e;s.arraySet(ee,z,G,Y,ae),X-=Y,G+=Y,V-=Y,ae+=Y,v.length-=Y;break}v.mode=12;break;case 17:for(;B<14;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}if(v.nlen=257+(31&I),I>>>=5,B-=5,v.ndist=1+(31&I),I>>>=5,B-=5,v.ncode=4+(15&I),I>>>=4,B-=4,286<v.nlen||30<v.ndist){k.msg="too many length or distance symbols",v.mode=30;break}v.have=0,v.mode=18;case 18:for(;v.have<v.ncode;){for(;B<3;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}v.lens[$[v.have++]]=7&I,I>>>=3,B-=3}for(;v.have<19;)v.lens[$[v.have++]]=0;if(v.lencode=v.lendyn,v.lenbits=7,P={bits:v.lenbits},j=d(0,v.lens,0,19,v.lencode,0,v.work,P),v.lenbits=P.bits,j){k.msg="invalid code lengths set",v.mode=30;break}v.have=0,v.mode=19;case 19:for(;v.have<v.nlen+v.ndist;){for(;he=(_=v.lencode[I&(1<<v.lenbits)-1])>>>16&255,we=65535&_,!((se=_>>>24)<=B);){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}if(we<16)I>>>=se,B-=se,v.lens[v.have++]=we;else{if(we===16){for(E=se+2;B<E;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}if(I>>>=se,B-=se,v.have===0){k.msg="invalid bit length repeat",v.mode=30;break}h=v.lens[v.have-1],Y=3+(3&I),I>>>=2,B-=2}else if(we===17){for(E=se+3;B<E;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}B-=se,h=0,Y=3+(7&(I>>>=se)),I>>>=3,B-=3}else{for(E=se+7;B<E;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}B-=se,h=0,Y=11+(127&(I>>>=se)),I>>>=7,B-=7}if(v.have+Y>v.nlen+v.ndist){k.msg="invalid bit length repeat",v.mode=30;break}for(;Y--;)v.lens[v.have++]=h}}if(v.mode===30)break;if(v.lens[256]===0){k.msg="invalid code -- missing end-of-block",v.mode=30;break}if(v.lenbits=9,P={bits:v.lenbits},j=d(a,v.lens,0,v.nlen,v.lencode,0,v.work,P),v.lenbits=P.bits,j){k.msg="invalid literal/lengths set",v.mode=30;break}if(v.distbits=6,v.distcode=v.distdyn,P={bits:v.distbits},j=d(m,v.lens,v.nlen,v.ndist,v.distcode,0,v.work,P),v.distbits=P.bits,j){k.msg="invalid distances set",v.mode=30;break}if(v.mode=20,A===6)break e;case 20:v.mode=21;case 21:if(6<=X&&258<=V){k.next_out=ae,k.avail_out=V,k.next_in=G,k.avail_in=X,v.hold=I,v.bits=B,u(k,J),ae=k.next_out,ee=k.output,V=k.avail_out,G=k.next_in,z=k.input,X=k.avail_in,I=v.hold,B=v.bits,v.mode===12&&(v.back=-1);break}for(v.back=0;he=(_=v.lencode[I&(1<<v.lenbits)-1])>>>16&255,we=65535&_,!((se=_>>>24)<=B);){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}if(he&&(240&he)==0){for(ye=se,Re=he,Ce=we;he=(_=v.lencode[Ce+((I&(1<<ye+Re)-1)>>ye)])>>>16&255,we=65535&_,!(ye+(se=_>>>24)<=B);){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}I>>>=ye,B-=ye,v.back+=ye}if(I>>>=se,B-=se,v.back+=se,v.length=we,he===0){v.mode=26;break}if(32&he){v.back=-1,v.mode=12;break}if(64&he){k.msg="invalid literal/length code",v.mode=30;break}v.extra=15&he,v.mode=22;case 22:if(v.extra){for(E=v.extra;B<E;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}v.length+=I&(1<<v.extra)-1,I>>>=v.extra,B-=v.extra,v.back+=v.extra}v.was=v.length,v.mode=23;case 23:for(;he=(_=v.distcode[I&(1<<v.distbits)-1])>>>16&255,we=65535&_,!((se=_>>>24)<=B);){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}if((240&he)==0){for(ye=se,Re=he,Ce=we;he=(_=v.distcode[Ce+((I&(1<<ye+Re)-1)>>ye)])>>>16&255,we=65535&_,!(ye+(se=_>>>24)<=B);){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}I>>>=ye,B-=ye,v.back+=ye}if(I>>>=se,B-=se,v.back+=se,64&he){k.msg="invalid distance code",v.mode=30;break}v.offset=we,v.extra=15&he,v.mode=24;case 24:if(v.extra){for(E=v.extra;B<E;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}v.offset+=I&(1<<v.extra)-1,I>>>=v.extra,B-=v.extra,v.back+=v.extra}if(v.offset>v.dmax){k.msg="invalid distance too far back",v.mode=30;break}v.mode=25;case 25:if(V===0)break e;if(Y=J-V,v.offset>Y){if((Y=v.offset-Y)>v.whave&&v.sane){k.msg="invalid distance too far back",v.mode=30;break}oe=Y>v.wnext?(Y-=v.wnext,v.wsize-Y):v.wnext-Y,Y>v.length&&(Y=v.length),ve=v.window}else ve=ee,oe=ae-v.offset,Y=v.length;for(V<Y&&(Y=V),V-=Y,v.length-=Y;ee[ae++]=ve[oe++],--Y;);v.length===0&&(v.mode=21);break;case 26:if(V===0)break e;ee[ae++]=v.length,V--,v.mode=21;break;case 27:if(v.wrap){for(;B<32;){if(X===0)break e;X--,I|=z[G++]<<B,B+=8}if(J-=V,k.total_out+=J,v.total+=J,J&&(k.adler=v.check=v.flags?n(v.check,ee,J,ae-J):l(v.check,ee,J,ae-J)),J=V,(v.flags?I:c(I))!==v.check){k.msg="incorrect data check",v.mode=30;break}B=I=0}v.mode=28;case 28:if(v.wrap&&v.flags){for(;B<32;){if(X===0)break e;X--,I+=z[G++]<<B,B+=8}if(I!==(4294967295&v.total)){k.msg="incorrect length check",v.mode=30;break}B=I=0}v.mode=29;case 29:j=1;break e;case 30:j=-3;break e;case 31:return-4;case 32:default:return e}return k.next_out=ae,k.avail_out=V,k.next_in=G,k.avail_in=X,v.hold=I,v.bits=B,(v.wsize||J!==k.avail_out&&v.mode<30&&(v.mode<27||A!==4))&&W(k,k.output,k.next_out,J-k.avail_out)?(v.mode=31,-4):(te-=k.avail_in,J-=k.avail_out,k.total_in+=te,k.total_out+=J,v.total+=J,v.wrap&&J&&(k.adler=v.check=v.flags?n(v.check,ee,J,k.next_out-J):l(v.check,ee,J,k.next_out-J)),k.data_type=v.bits+(v.last?64:0)+(v.mode===12?128:0)+(v.mode===20||v.mode===15?256:0),(te==0&&J===0||A===4)&&j===t&&(j=-5),j)},g.inflateEnd=function(k){if(!k||!k.state)return e;var A=k.state;return A.window&&(A.window=null),k.state=null,t},g.inflateGetHeader=function(k,A){var v;return k&&k.state?(2&(v=k.state).wrap)==0?e:((v.head=A).done=!1,t):e},g.inflateSetDictionary=function(k,A){var v,z=A.length;return k&&k.state?(v=k.state).wrap!==0&&v.mode!==11?e:v.mode===11&&l(1,A,z,0)!==v.check?-3:W(k,A,z,z)?(v.mode=31,-4):(v.havedict=1,t):e},g.inflateInfo="pako inflate (from Nodeca project)"},{"../utils/common":41,"./adler32":43,"./crc32":45,"./inffast":48,"./inftrees":50}],50:[function(p,f,g){var s=p("../utils/common"),l=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0],n=[16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78],u=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0],d=[16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64];f.exports=function(a,m,t,e,i,r,o,c){var x,b,w,T,L,U,R,S,M,W=c.bits,k=0,A=0,v=0,z=0,ee=0,G=0,ae=0,X=0,V=0,I=0,B=null,te=0,J=new s.Buf16(16),Y=new s.Buf16(16),oe=null,ve=0;for(k=0;k<=15;k++)J[k]=0;for(A=0;A<e;A++)J[m[t+A]]++;for(ee=W,z=15;1<=z&&J[z]===0;z--);if(z<ee&&(ee=z),z===0)return i[r++]=20971520,i[r++]=20971520,c.bits=1,0;for(v=1;v<z&&J[v]===0;v++);for(ee<v&&(ee=v),k=X=1;k<=15;k++)if(X<<=1,(X-=J[k])<0)return-1;if(0<X&&(a===0||z!==1))return-1;for(Y[1]=0,k=1;k<15;k++)Y[k+1]=Y[k]+J[k];for(A=0;A<e;A++)m[t+A]!==0&&(o[Y[m[t+A]]++]=A);if(U=a===0?(B=oe=o,19):a===1?(B=l,te-=257,oe=n,ve-=257,256):(B=u,oe=d,-1),k=v,L=r,ae=A=I=0,w=-1,T=(V=1<<(G=ee))-1,a===1&&852<V||a===2&&592<V)return 1;for(;;){for(R=k-ae,M=o[A]<U?(S=0,o[A]):o[A]>U?(S=oe[ve+o[A]],B[te+o[A]]):(S=96,0),x=1<<k-ae,v=b=1<<G;i[L+(I>>ae)+(b-=x)]=R<<24|S<<16|M|0,b!==0;);for(x=1<<k-1;I&x;)x>>=1;if(x!==0?(I&=x-1,I+=x):I=0,A++,--J[k]==0){if(k===z)break;k=m[t+o[A]]}if(ee<k&&(I&T)!==w){for(ae===0&&(ae=ee),L+=v,X=1<<(G=k-ae);G+ae<z&&!((X-=J[G+ae])<=0);)G++,X<<=1;if(V+=1<<G,a===1&&852<V||a===2&&592<V)return 1;i[w=I&T]=ee<<24|G<<16|L-r|0}}return I!==0&&(i[L+I]=k-ae<<24|64<<16|0),c.bits=ee,0}},{"../utils/common":41}],51:[function(p,f,g){f.exports={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"}},{}],52:[function(p,f,g){var s=p("../utils/common"),l=0,n=1;function u(_){for(var D=_.length;0<=--D;)_[D]=0}var d=0,a=29,m=256,t=m+1+a,e=30,i=19,r=2*t+1,o=15,c=16,x=7,b=256,w=16,T=17,L=18,U=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],R=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],S=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7],M=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],W=new Array(2*(t+2));u(W);var k=new Array(2*e);u(k);var A=new Array(512);u(A);var v=new Array(256);u(v);var z=new Array(a);u(z);var ee,G,ae,X=new Array(e);function V(_,D,$,H,N){this.static_tree=_,this.extra_bits=D,this.extra_base=$,this.elems=H,this.max_length=N,this.has_stree=_&&_.length}function I(_,D){this.dyn_tree=_,this.max_code=0,this.stat_desc=D}function B(_){return _<256?A[_]:A[256+(_>>>7)]}function te(_,D){_.pending_buf[_.pending++]=255&D,_.pending_buf[_.pending++]=D>>>8&255}function J(_,D,$){_.bi_valid>c-$?(_.bi_buf|=D<<_.bi_valid&65535,te(_,_.bi_buf),_.bi_buf=D>>c-_.bi_valid,_.bi_valid+=$-c):(_.bi_buf|=D<<_.bi_valid&65535,_.bi_valid+=$)}function Y(_,D,$){J(_,$[2*D],$[2*D+1])}function oe(_,D){for(var $=0;$|=1&_,_>>>=1,$<<=1,0<--D;);return $>>>1}function ve(_,D,$){var H,N,Z=new Array(o+1),re=0;for(H=1;H<=o;H++)Z[H]=re=re+$[H-1]<<1;for(N=0;N<=D;N++){var q=_[2*N+1];q!==0&&(_[2*N]=oe(Z[q]++,q))}}function se(_){var D;for(D=0;D<t;D++)_.dyn_ltree[2*D]=0;for(D=0;D<e;D++)_.dyn_dtree[2*D]=0;for(D=0;D<i;D++)_.bl_tree[2*D]=0;_.dyn_ltree[2*b]=1,_.opt_len=_.static_len=0,_.last_lit=_.matches=0}function he(_){8<_.bi_valid?te(_,_.bi_buf):0<_.bi_valid&&(_.pending_buf[_.pending++]=_.bi_buf),_.bi_buf=0,_.bi_valid=0}function we(_,D,$,H){var N=2*D,Z=2*$;return _[N]<_[Z]||_[N]===_[Z]&&H[D]<=H[$]}function ye(_,D,$){for(var H=_.heap[$],N=$<<1;N<=_.heap_len&&(N<_.heap_len&&we(D,_.heap[N+1],_.heap[N],_.depth)&&N++,!we(D,H,_.heap[N],_.depth));)_.heap[$]=_.heap[N],$=N,N<<=1;_.heap[$]=H}function Re(_,D,$){var H,N,Z,re,q=0;if(_.last_lit!==0)for(;H=_.pending_buf[_.d_buf+2*q]<<8|_.pending_buf[_.d_buf+2*q+1],N=_.pending_buf[_.l_buf+q],q++,H===0?Y(_,N,D):(Y(_,(Z=v[N])+m+1,D),(re=U[Z])!==0&&J(_,N-=z[Z],re),Y(_,Z=B(--H),$),(re=R[Z])!==0&&J(_,H-=X[Z],re)),q<_.last_lit;);Y(_,b,D)}function Ce(_,D){var $,H,N,Z=D.dyn_tree,re=D.stat_desc.static_tree,q=D.stat_desc.has_stree,ne=D.stat_desc.elems,_e=-1;for(_.heap_len=0,_.heap_max=r,$=0;$<ne;$++)Z[2*$]!==0?(_.heap[++_.heap_len]=_e=$,_.depth[$]=0):Z[2*$+1]=0;for(;_.heap_len<2;)Z[2*(N=_.heap[++_.heap_len]=_e<2?++_e:0)]=1,_.depth[N]=0,_.opt_len--,q&&(_.static_len-=re[2*N+1]);for(D.max_code=_e,$=_.heap_len>>1;1<=$;$--)ye(_,Z,$);for(N=ne;$=_.heap[1],_.heap[1]=_.heap[_.heap_len--],ye(_,Z,1),H=_.heap[1],_.heap[--_.heap_max]=$,_.heap[--_.heap_max]=H,Z[2*N]=Z[2*$]+Z[2*H],_.depth[N]=(_.depth[$]>=_.depth[H]?_.depth[$]:_.depth[H])+1,Z[2*$+1]=Z[2*H+1]=N,_.heap[1]=N++,ye(_,Z,1),2<=_.heap_len;);_.heap[--_.heap_max]=_.heap[1],(function(ce,Se){var Oe,Fe,je,Ee,ze,Me,Ue=Se.dyn_tree,tt=Se.max_code,Ze=Se.stat_desc.static_tree,rt=Se.stat_desc.has_stree,nt=Se.stat_desc.extra_bits,O=Se.stat_desc.extra_base,Q=Se.stat_desc.max_length,ie=0;for(Ee=0;Ee<=o;Ee++)ce.bl_count[Ee]=0;for(Ue[2*ce.heap[ce.heap_max]+1]=0,Oe=ce.heap_max+1;Oe<r;Oe++)Q<(Ee=Ue[2*Ue[2*(Fe=ce.heap[Oe])+1]+1]+1)&&(Ee=Q,ie++),Ue[2*Fe+1]=Ee,tt<Fe||(ce.bl_count[Ee]++,ze=0,O<=Fe&&(ze=nt[Fe-O]),Me=Ue[2*Fe],ce.opt_len+=Me*(Ee+ze),rt&&(ce.static_len+=Me*(Ze[2*Fe+1]+ze)));if(ie!==0){do{for(Ee=Q-1;ce.bl_count[Ee]===0;)Ee--;ce.bl_count[Ee]--,ce.bl_count[Ee+1]+=2,ce.bl_count[Q]--,ie-=2}while(0<ie);for(Ee=Q;Ee!==0;Ee--)for(Fe=ce.bl_count[Ee];Fe!==0;)tt<(je=ce.heap[--Oe])||(Ue[2*je+1]!==Ee&&(ce.opt_len+=(Ee-Ue[2*je+1])*Ue[2*je],Ue[2*je+1]=Ee),Fe--)}})(_,D),ve(Z,_e,_.bl_count)}function h(_,D,$){var H,N,Z=-1,re=D[1],q=0,ne=7,_e=4;for(re===0&&(ne=138,_e=3),D[2*($+1)+1]=65535,H=0;H<=$;H++)N=re,re=D[2*(H+1)+1],++q<ne&&N===re||(q<_e?_.bl_tree[2*N]+=q:N!==0?(N!==Z&&_.bl_tree[2*N]++,_.bl_tree[2*w]++):q<=10?_.bl_tree[2*T]++:_.bl_tree[2*L]++,Z=N,_e=(q=0)===re?(ne=138,3):N===re?(ne=6,3):(ne=7,4))}function j(_,D,$){var H,N,Z=-1,re=D[1],q=0,ne=7,_e=4;for(re===0&&(ne=138,_e=3),H=0;H<=$;H++)if(N=re,re=D[2*(H+1)+1],!(++q<ne&&N===re)){if(q<_e)for(;Y(_,N,_.bl_tree),--q!=0;);else N!==0?(N!==Z&&(Y(_,N,_.bl_tree),q--),Y(_,w,_.bl_tree),J(_,q-3,2)):q<=10?(Y(_,T,_.bl_tree),J(_,q-3,3)):(Y(_,L,_.bl_tree),J(_,q-11,7));Z=N,_e=(q=0)===re?(ne=138,3):N===re?(ne=6,3):(ne=7,4)}}u(X);var P=!1;function E(_,D,$,H){J(_,(d<<1)+(H?1:0),3),(function(N,Z,re,q){he(N),te(N,re),te(N,~re),s.arraySet(N.pending_buf,N.window,Z,re,N.pending),N.pending+=re})(_,D,$)}g._tr_init=function(_){P||((function(){var D,$,H,N,Z,re=new Array(o+1);for(N=H=0;N<a-1;N++)for(z[N]=H,D=0;D<1<<U[N];D++)v[H++]=N;for(v[H-1]=N,N=Z=0;N<16;N++)for(X[N]=Z,D=0;D<1<<R[N];D++)A[Z++]=N;for(Z>>=7;N<e;N++)for(X[N]=Z<<7,D=0;D<1<<R[N]-7;D++)A[256+Z++]=N;for($=0;$<=o;$++)re[$]=0;for(D=0;D<=143;)W[2*D+1]=8,D++,re[8]++;for(;D<=255;)W[2*D+1]=9,D++,re[9]++;for(;D<=279;)W[2*D+1]=7,D++,re[7]++;for(;D<=287;)W[2*D+1]=8,D++,re[8]++;for(ve(W,t+1,re),D=0;D<e;D++)k[2*D+1]=5,k[2*D]=oe(D,5);ee=new V(W,U,m+1,t,o),G=new V(k,R,0,e,o),ae=new V(new Array(0),S,0,i,x)})(),P=!0),_.l_desc=new I(_.dyn_ltree,ee),_.d_desc=new I(_.dyn_dtree,G),_.bl_desc=new I(_.bl_tree,ae),_.bi_buf=0,_.bi_valid=0,se(_)},g._tr_stored_block=E,g._tr_flush_block=function(_,D,$,H){var N,Z,re=0;0<_.level?(_.strm.data_type===2&&(_.strm.data_type=(function(q){var ne,_e=4093624447;for(ne=0;ne<=31;ne++,_e>>>=1)if(1&_e&&q.dyn_ltree[2*ne]!==0)return l;if(q.dyn_ltree[18]!==0||q.dyn_ltree[20]!==0||q.dyn_ltree[26]!==0)return n;for(ne=32;ne<m;ne++)if(q.dyn_ltree[2*ne]!==0)return n;return l})(_)),Ce(_,_.l_desc),Ce(_,_.d_desc),re=(function(q){var ne;for(h(q,q.dyn_ltree,q.l_desc.max_code),h(q,q.dyn_dtree,q.d_desc.max_code),Ce(q,q.bl_desc),ne=i-1;3<=ne&&q.bl_tree[2*M[ne]+1]===0;ne--);return q.opt_len+=3*(ne+1)+5+5+4,ne})(_),N=_.opt_len+3+7>>>3,(Z=_.static_len+3+7>>>3)<=N&&(N=Z)):N=Z=$+5,$+4<=N&&D!==-1?E(_,D,$,H):_.strategy===4||Z===N?(J(_,2+(H?1:0),3),Re(_,W,k)):(J(_,4+(H?1:0),3),(function(q,ne,_e,ce){var Se;for(J(q,ne-257,5),J(q,_e-1,5),J(q,ce-4,4),Se=0;Se<ce;Se++)J(q,q.bl_tree[2*M[Se]+1],3);j(q,q.dyn_ltree,ne-1),j(q,q.dyn_dtree,_e-1)})(_,_.l_desc.max_code+1,_.d_desc.max_code+1,re+1),Re(_,_.dyn_ltree,_.dyn_dtree)),se(_),H&&he(_)},g._tr_tally=function(_,D,$){return _.pending_buf[_.d_buf+2*_.last_lit]=D>>>8&255,_.pending_buf[_.d_buf+2*_.last_lit+1]=255&D,_.pending_buf[_.l_buf+_.last_lit]=255&$,_.last_lit++,D===0?_.dyn_ltree[2*$]++:(_.matches++,D--,_.dyn_ltree[2*(v[$]+m+1)]++,_.dyn_dtree[2*B(D)]++),_.last_lit===_.lit_bufsize-1},g._tr_align=function(_){J(_,2,3),Y(_,b,W),(function(D){D.bi_valid===16?(te(D,D.bi_buf),D.bi_buf=0,D.bi_valid=0):8<=D.bi_valid&&(D.pending_buf[D.pending++]=255&D.bi_buf,D.bi_buf>>=8,D.bi_valid-=8)})(_)}},{"../utils/common":41}],53:[function(p,f,g){f.exports=function(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}},{}],54:[function(p,f,g){(function(s){(function(l,n){if(!l.setImmediate){var u,d,a,m,t=1,e={},i=!1,r=l.document,o=Object.getPrototypeOf&&Object.getPrototypeOf(l);o=o&&o.setTimeout?o:l,u={}.toString.call(l.process)==="[object process]"?function(w){process.nextTick(function(){x(w)})}:(function(){if(l.postMessage&&!l.importScripts){var w=!0,T=l.onmessage;return l.onmessage=function(){w=!1},l.postMessage("","*"),l.onmessage=T,w}})()?(m="setImmediate$"+Math.random()+"$",l.addEventListener?l.addEventListener("message",b,!1):l.attachEvent("onmessage",b),function(w){l.postMessage(m+w,"*")}):l.MessageChannel?((a=new MessageChannel).port1.onmessage=function(w){x(w.data)},function(w){a.port2.postMessage(w)}):r&&"onreadystatechange"in r.createElement("script")?(d=r.documentElement,function(w){var T=r.createElement("script");T.onreadystatechange=function(){x(w),T.onreadystatechange=null,d.removeChild(T),T=null},d.appendChild(T)}):function(w){setTimeout(x,0,w)},o.setImmediate=function(w){typeof w!="function"&&(w=new Function(""+w));for(var T=new Array(arguments.length-1),L=0;L<T.length;L++)T[L]=arguments[L+1];var U={callback:w,args:T};return e[t]=U,u(t),t++},o.clearImmediate=c}function c(w){delete e[w]}function x(w){if(i)setTimeout(x,0,w);else{var T=e[w];if(T){i=!0;try{(function(L){var U=L.callback,R=L.args;switch(R.length){case 0:U();break;case 1:U(R[0]);break;case 2:U(R[0],R[1]);break;case 3:U(R[0],R[1],R[2]);break;default:U.apply(n,R)}})(T)}finally{c(w),i=!1}}}}function b(w){w.source===l&&typeof w.data=="string"&&w.data.indexOf(m)===0&&x(+w.data.slice(m.length))}})(typeof self>"u"?s===void 0?this:s:self)}).call(this,typeof it<"u"?it:typeof self<"u"?self:typeof window<"u"?window:{})},{}]},{},[10])(10)})})(mt)),mt.exports}var Kt=qt();const Jt=Bt(Kt);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qt=C=>C.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),er=C=>C.replace(/^([A-Z])|[\s-_]+(\w)/g,(F,p,f)=>f?f.toUpperCase():p.toLowerCase()),yt=C=>{const F=er(C);return F.charAt(0).toUpperCase()+F.slice(1)},It=(...C)=>C.filter((F,p,f)=>!!F&&F.trim()!==""&&f.indexOf(F)===p).join(" ").trim(),tr=C=>{for(const F in C)if(F.startsWith("aria-")||F==="role"||F==="title")return!0};/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var rr={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nr=K.forwardRef(({color:C="currentColor",size:F=24,strokeWidth:p=2,absoluteStrokeWidth:f,className:g="",children:s,iconNode:l,...n},u)=>K.createElement("svg",{ref:u,...rr,width:F,height:F,stroke:C,strokeWidth:f?Number(p)*24/Number(F):p,className:It("lucide",g),...!s&&!tr(n)&&{"aria-hidden":"true"},...n},[...l.map(([d,a])=>K.createElement(d,a)),...Array.isArray(s)?s:[s]]));/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ge=(C,F)=>{const p=K.forwardRef(({className:f,...g},s)=>K.createElement(nr,{ref:s,iconNode:F,className:It(`lucide-${Qt(yt(C))}`,`lucide-${C}`,f),...g}));return p.displayName=yt(C),p};/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ir=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m14.31 8 5.74 9.94",key:"1y6ab4"}],["path",{d:"M9.69 8h11.48",key:"1wxppr"}],["path",{d:"m7.38 12 5.74-9.94",key:"1grp0k"}],["path",{d:"M9.69 16 3.95 6.06",key:"libnyf"}],["path",{d:"M14.31 16H2.83",key:"x5fava"}],["path",{d:"m16.62 12-5.74 9.94",key:"1vwawt"}]],ar=ge("aperture",ir);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sr=[["path",{d:"M7 7h10v10",key:"1tivn9"}],["path",{d:"M7 17 17 7",key:"1vkiza"}]],or=ge("arrow-up-right",sr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lr=[["path",{d:"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z",key:"1tc9qg"}],["circle",{cx:"12",cy:"13",r:"3",key:"1vg3eu"}]],Et=ge("camera",lr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cr=[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]],st=ge("check",cr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ur=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12",key:"1pkeuh"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16",key:"4dfq90"}]],hr=ge("circle-alert",ur);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fr=[["path",{d:"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z",key:"p7xjir"}]],Nt=ge("cloud",fr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dr=[["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M17 20v2",key:"1rnc9c"}],["path",{d:"M17 2v2",key:"11trls"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M2 17h2",key:"7oei6x"}],["path",{d:"M2 7h2",key:"asdhe0"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"M20 17h2",key:"1fpfkl"}],["path",{d:"M20 7h2",key:"1o8tra"}],["path",{d:"M7 20v2",key:"4gnj0m"}],["path",{d:"M7 2v2",key:"1i4yhu"}],["rect",{x:"4",y:"4",width:"16",height:"16",rx:"2",key:"1vbyd7"}],["rect",{x:"8",y:"8",width:"8",height:"8",rx:"1",key:"z9xiuo"}]],mr=ge("cpu",dr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pr=[["path",{d:"M12 15V3",key:"m9g1x1"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["path",{d:"m7 10 5 5 5-5",key:"brsn70"}]],Tt=ge("download",pr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gr=[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"M10 14 21 3",key:"gplh6r"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",key:"a6xqqp"}]],vr=ge("external-link",gr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xr=[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]],br=ge("eye",xr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _r=[["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}],["path",{d:"M3 7V5a2 2 0 0 1 2-2h2",key:"aa7l1z"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2",key:"4qcy5o"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2",key:"6vwrx8"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2",key:"ioqczr"}]],kt=ge("focus",_r);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wr=[["circle",{cx:"15",cy:"19",r:"2",key:"u2pros"}],["path",{d:"M20.9 19.8A2 2 0 0 0 22 18V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h5.1",key:"1jj40k"}],["path",{d:"M15 11v-1",key:"cntcp"}],["path",{d:"M15 17v-2",key:"1279jj"}]],Rt=ge("folder-archive",wr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yr=[["path",{d:"M16 5h6",key:"1vod17"}],["path",{d:"M19 2v6",key:"4bpg5p"}],["path",{d:"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5",key:"1ue2ih"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",key:"1xmnt7"}],["circle",{cx:"9",cy:"9",r:"2",key:"af1f0g"}]],St=ge("image-plus",yr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Er=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2",key:"1m3agn"}],["circle",{cx:"9",cy:"9",r:"2",key:"af1f0g"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",key:"1xmnt7"}]],Tr=ge("image",Er);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kr=[["path",{d:"M18 22H4a2 2 0 0 1-2-2V6",key:"pblm9e"}],["path",{d:"m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18",key:"nf6bnh"}],["circle",{cx:"12",cy:"8",r:"2",key:"1822b1"}],["rect",{width:"16",height:"16",x:"6",y:"2",rx:"2",key:"12espp"}]],Rr=ge("images",kr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sr=[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",key:"1s6t7t"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor",key:"w0ekpg"}]],Cr=ge("key-round",Sr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ar=[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]],Fr=ge("loader-circle",Ar);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ur=[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"m21 3-7 7",key:"1l2asr"}],["path",{d:"m3 21 7-7",key:"tjx5ai"}],["path",{d:"M9 21H3v-6",key:"wtvkvv"}]],Dr=ge("maximize-2",Ur);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lr=[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",key:"a7tn18"}]],Mr=ge("moon",Lr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Br=[["path",{d:"m18 8 4 4-4 4",key:"1ak13k"}],["path",{d:"M2 12h20",key:"9i4pu4"}],["path",{d:"m6 8-4 4 4 4",key:"15zrgr"}]],zt=ge("move-horizontal",Br);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ir=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]],Ct=ge("plus",Ir);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nr=[["path",{d:"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",key:"1p45f6"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}]],At=ge("rotate-cw",Nr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zr=[["path",{d:"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",key:"1qme2f"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]],Pr=ge("settings",zr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Or=[["line",{x1:"21",x2:"14",y1:"4",y2:"4",key:"obuewd"}],["line",{x1:"10",x2:"3",y1:"4",y2:"4",key:"1q6298"}],["line",{x1:"21",x2:"12",y1:"12",y2:"12",key:"1iu8h1"}],["line",{x1:"8",x2:"3",y1:"12",y2:"12",key:"ntss68"}],["line",{x1:"21",x2:"16",y1:"20",y2:"20",key:"14d8ph"}],["line",{x1:"12",x2:"3",y1:"20",y2:"20",key:"m0wm8r"}],["line",{x1:"14",x2:"14",y1:"2",y2:"6",key:"14e1ph"}],["line",{x1:"8",x2:"8",y1:"10",y2:"14",key:"1i6ji0"}],["line",{x1:"16",x2:"16",y1:"18",y2:"22",key:"1lctlv"}]],Pt=ge("sliders-horizontal",Or);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jr=[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]],Wr=ge("sun",jr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gr=[["path",{d:"M12 3v12",key:"1x0j5s"}],["path",{d:"m17 8-5-5-5 5",key:"7q97r8"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}]],$r=ge("upload",Gr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xr=[["path",{d:"m16 11 2 2 4-4",key:"9rsbq5"}],["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}]],Hr=ge("user-check",Xr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vr=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],ft=ge("x",Vr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yr=[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",key:"1xq2db"}]],Zr=ge("zap",Yr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qr=[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65",key:"13gj7c"}],["line",{x1:"11",x2:"11",y1:"8",y2:"14",key:"1vmskp"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11",key:"durymu"}]],Kr=ge("zoom-in",qr);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jr=[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65",key:"13gj7c"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11",key:"durymu"}]],Qr=ge("zoom-out",Jr);function en(C){return new Promise((F,p)=>{const f=new Image;f.crossOrigin="anonymous",f.onload=()=>F(f),f.onerror=()=>p(new Error(`Could not load sample image: ${C}`)),f.src=C})}async function ot(C,F=540,p=7,f=.08){const g=await en(C),s=g.naturalHeight/Math.max(1,g.naturalWidth),l=F,n=Math.max(1,Math.round(F*s)),u=Math.round(l*.72),d=Math.round(n*.72),a=document.createElement("canvas");a.width=u,a.height=d;const m=a.getContext("2d");m.imageSmoothingEnabled=!0,m.imageSmoothingQuality="medium",m.drawImage(g,0,0,u,d);const t=document.createElement("canvas");t.width=l,t.height=n;const e=t.getContext("2d",{willReadFrequently:!0});e.imageSmoothingEnabled=!0,e.imageSmoothingQuality="high",e.drawImage(a,0,0,l,n);const i=e.getImageData(0,0,l,n),r=i.data;let o=l*73856093^n*19349663;for(let c=0;c<r.length;c+=4){o=o*1664525+1013904223>>>0;const x=((o&255)/255-.5)*2*p,b=((o>>8&255)/255-.5)*2*p,w=r[c]*(1-f)+124*f+x,T=r[c+1]*(1-f)+122*f+x*.7+b*.3,L=r[c+2]*(1-f)+120*f+b;r[c]=w<0?0:w>255?255:w,r[c+1]=T<0?0:T>255?255:T,r[c+2]=L<0?0:L>255?255:L}return e.putImageData(i,0,0),t}const Pe="/ImageUP/",He=[{id:"portrait-golden",name:"Natural Light Portrait",label:"Portrait",description:"Outdoor portrait (Unsplash) — tests face restoration & Smart HDR face relight",url:`${Pe}samples/portrait-golden.jpg`,loadCanvas:()=>ot(`${Pe}samples/portrait-golden.jpg`,540,7,.11)},{id:"coastal-dusk",name:"Capri Lighthouse Sunset",label:"Lighthouse",description:"Backlit sunset lighthouse (Unsplash) — tests Smart HDR shadow & highlight fusion",url:`${Pe}samples/coastal-dusk.jpg`,loadCanvas:()=>ot(`${Pe}samples/coastal-dusk.jpg`,540,8,.12)},{id:"tokyo-rain",name:"Rainy Tokyo Street",label:"Night Street",description:"Wet neon street reflections (Unsplash) — tests low-light denoise & Rich Contrast",url:`${Pe}samples/tokyo-rain.jpg`,loadCanvas:()=>ot(`${Pe}samples/tokyo-rain.jpg`,540,10,.1)},{id:"cafe-morning",name:"Morning Coffee Table",label:"Coffee",description:"Warm cafe espresso & latte art (Unsplash) — tests Photonic micro-texture",url:`${Pe}samples/cafe-morning.jpg`,loadCanvas:()=>ot(`${Pe}samples/cafe-morning.jpg`,540,6,.1)}],tn=({studioFeature:C,onTrySample:F})=>{const p=K.useRef(null),[f,g]=K.useState(0),[s,l]=K.useState(48),[n,u]=K.useState(!1);K.useEffect(()=>{g(C==="flagship"?1:0)},[C]);const d=He[f]??He[0],a=K.useCallback(t=>{const e=p.current;if(!e)return;const i=e.getBoundingClientRect();if(i.width<=0)return;const r=(t-i.left)/i.width*100;l(Math.max(4,Math.min(96,r)))},[]);K.useEffect(()=>{if(!n)return;const t=i=>a(i.clientX),e=()=>u(!1);return window.addEventListener("pointermove",t),window.addEventListener("pointerup",e),()=>{window.removeEventListener("pointermove",t),window.removeEventListener("pointerup",e)}},[n,a]);const m=t=>{t.key==="ArrowLeft"?(t.preventDefault(),l(e=>Math.max(0,e-5))):t.key==="ArrowRight"&&(t.preventDefault(),l(e=>Math.min(100,e+5)))};return y.jsx("div",{className:"gallery-showcase",children:y.jsxs("div",{ref:p,className:`gallery-stage ${n?"is-dragging":""}`,role:"slider",tabIndex:0,"aria-label":`Before and after comparison of ${d.name}. Drag or press Left and Right arrow keys.`,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.round(s),onKeyDown:m,onPointerDown:t=>{u(!0),a(t.clientX)},children:[y.jsx("img",{src:d.url,alt:`${d.name} before enhancement`,className:"gallery-img gallery-img-before",draggable:!1}),y.jsx("img",{src:d.url,alt:`${d.name} after enhancement`,className:"gallery-img gallery-img-after",style:{clipPath:`inset(0 0 0 ${s}%)`},draggable:!1}),y.jsx("div",{className:"gallery-divider",style:{left:`${s}%`},"aria-hidden":"true",children:y.jsx("div",{className:"gallery-handle",children:y.jsx(zt,{size:15,strokeWidth:2})})}),y.jsx("span",{className:"gallery-badge badge-left",style:{opacity:s<16?0:1},children:"Original"}),y.jsx("span",{className:"gallery-badge badge-right",style:{opacity:s>84?0:1},children:C==="flagship"?"Smart HDR 5":"Enhanced HD"}),y.jsxs("div",{className:"gallery-overlay-bar",onPointerDown:t=>t.stopPropagation(),children:[y.jsx("div",{className:"gallery-switcher",role:"group","aria-label":"Preview sample",children:He.map((t,e)=>y.jsx("button",{type:"button",className:`gallery-switch-chip ${e===f?"active":""}`,"aria-pressed":e===f,onClick:()=>g(e),children:t.label},t.id))}),F&&y.jsx("button",{type:"button",className:"gallery-open-btn",onClick:()=>F(d),children:"Test this photo"})]})]})})},rn=({studioFeature:C,uploadMode:F,onUploadModeChange:p,onFilesSelected:f,onSampleSelected:g,onSampleBatchSelected:s})=>{const l=K.useRef(null),n=K.useId(),[u,d]=K.useState(!1),a=e=>{e.preventDefault(),d(!1);const i=Array.from(e.dataTransfer.files).filter(o=>o.type.startsWith("image/"));if(i.length===0)return;const r=i.length>1?"batch":F;f(r==="single"?[i[0]]:i,r)},m=F==="batch",t=C==="flagship";return y.jsx("main",{className:"landing-shell",children:y.jsxs("div",{className:"landing-container",children:[y.jsxs("div",{className:"landing-left",children:[y.jsxs("div",{className:"landing-copy",children:[y.jsx("h1",{className:"landing-title",children:t?y.jsxs(y.Fragment,{children:["Flagship HDR,",y.jsx("br",{}),y.jsx("span",{className:"landing-title-soft",children:"from any phone."})]}):y.jsxs(y.Fragment,{children:["Every photo,",y.jsx("br",{}),y.jsx("span",{className:"landing-title-soft",children:"studio sharp."})]})}),y.jsx("p",{className:"landing-subtitle",children:t?"Guided Smart HDR exposure fusion, AI face-priority lighting, OKLab color science, and 24MP+ neural clarity — right in your browser.":"Restore soft faces, strip shadow noise, and upscale low-res shots to crisp 2× or 4× HD locally on your GPU."})]}),y.jsxs("section",{className:`upload-card ${u?"drag-over":""}`,"aria-label":m?"Drop multiple photos to upload":"Drop a photo to upload",onDragOver:e=>{e.preventDefault(),d(!0)},onDragLeave:()=>d(!1),onDrop:a,children:[y.jsx("input",{id:n,ref:l,type:"file",multiple:m,accept:"image/png,image/jpeg,image/webp,image/avif,image/gif",className:"sr-only",onChange:e=>{const i=Array.from(e.target.files??[]).filter(r=>r.type.startsWith("image/"));if(i.length>0){const r=i.length>1?"batch":F;f(r==="single"?[i[0]]:i,r)}e.target.value=""}}),y.jsxs("div",{className:"upload-card-top",children:[y.jsxs("div",{className:"upload-mode-pill",role:"tablist","aria-label":"Upload mode",children:[y.jsxs("button",{type:"button",role:"tab","aria-selected":!m,className:`upload-mode-btn ${m?"":"active"}`,onClick:()=>p("single"),children:[y.jsx(Tr,{size:14,"aria-hidden":"true"}),y.jsx("span",{children:"Single"})]}),y.jsxs("button",{type:"button",role:"tab","aria-selected":m,className:`upload-mode-btn ${m?"active":""}`,onClick:()=>p("batch"),children:[y.jsx(Rr,{size:14,"aria-hidden":"true"}),y.jsx("span",{children:"Batch"})]})]}),y.jsx("span",{className:"upload-formats",children:"JPG · PNG · WebP · AVIF"})]}),y.jsxs("div",{className:"upload-card-body",children:[y.jsxs("button",{type:"button",className:"upload-primary-btn",onClick:()=>{var e;return(e=l.current)==null?void 0:e.click()},children:[y.jsx($r,{size:16,strokeWidth:2.2,"aria-hidden":"true"}),y.jsx("span",{children:m?"Select Photos":"Upload Photo"})]}),y.jsx("p",{className:"upload-hint",children:m?"Drag & drop multiple photos — exports as a single ZIP":y.jsxs(y.Fragment,{children:["Or drag & drop anywhere",y.jsxs("span",{className:"desktop-paste-hint",children:[" ","· paste with ",y.jsx("kbd",{children:"Ctrl"}),"+",y.jsx("kbd",{children:"V"})]})]})})]})]}),y.jsxs("div",{className:"samples-section",children:[y.jsxs("div",{className:"samples-header",children:[y.jsx("span",{className:"samples-label",children:m?"Try a 4-photo batch":"Try a sample photo"}),m&&y.jsxs("button",{type:"button",className:"samples-batch-link",onClick:()=>s(He),children:[y.jsx("span",{children:"Load all 4"}),y.jsx(or,{size:13,"aria-hidden":"true"})]})]}),y.jsx("div",{className:"samples-grid",children:He.map(e=>y.jsxs("button",{type:"button",className:"sample-card",onClick:()=>m?s(He):g(e),children:[y.jsx("img",{src:e.url,alt:e.name,loading:"eager"}),y.jsx("span",{className:"sample-card-label",children:e.label})]},e.id))})]})]}),y.jsx("div",{className:"landing-right",children:y.jsx(tn,{studioFeature:C,onTrySample:g})})]})})},nn=({originalCanvas:C,enhancedCanvas:F,isEnhancing:p,enhanceStatus:f})=>{const g=K.useRef(null),s=K.useRef(null),l=K.useRef(null),n=K.useRef(null),[u,d]=K.useState({width:0,height:0}),[a,m]=K.useState(50),[t,e]=K.useState(!1),[i,r]=K.useState(!1),[o,c]=K.useState(!1);K.useEffect(()=>{const R=g.current;if(!R)return;const S=()=>{const W=getComputedStyle(R),k=parseFloat(W.paddingLeft)+parseFloat(W.paddingRight),A=parseFloat(W.paddingTop)+parseFloat(W.paddingBottom);d({width:Math.max(120,R.clientWidth-k),height:Math.max(120,R.clientHeight-A)})};S();const M=new ResizeObserver(S);return M.observe(R),()=>M.disconnect()},[]),K.useEffect(()=>{const R=l.current;if(!R)return;R.width=C.width,R.height=C.height;const S=R.getContext("2d");S&&(S.clearRect(0,0,R.width,R.height),S.drawImage(C,0,0)),c(!1)},[C]),K.useEffect(()=>{const R=n.current;if(!R||!F)return;R.width=F.width,R.height=F.height;const S=R.getContext("2d");S&&(S.clearRect(0,0,R.width,R.height),S.drawImage(F,0,0))},[F]),K.useEffect(()=>{F&&m(50)},[F]);const x=K.useCallback(R=>{const S=s.current;if(!S)return;const M=S.getBoundingClientRect();if(M.width<=0)return;const W=(R-M.left)/M.width*100;m(Math.max(0,Math.min(100,W)))},[]);K.useEffect(()=>{if(!t)return;const R=M=>x(M.clientX),S=()=>e(!1);return window.addEventListener("pointermove",R),window.addEventListener("pointerup",S),()=>{window.removeEventListener("pointermove",R),window.removeEventListener("pointerup",S)}},[t,x]),K.useEffect(()=>{const R=M=>{M.key==="\\"&&!(M.target instanceof HTMLInputElement)&&r(!0)},S=M=>{M.key==="\\"&&r(!1)};return window.addEventListener("keydown",R),window.addEventListener("keyup",S),()=>{window.removeEventListener("keydown",R),window.removeEventListener("keyup",S)}},[]);const b=R=>{U&&(R.key==="ArrowLeft"?(R.preventDefault(),m(S=>Math.max(0,S-5))):R.key==="ArrowRight"&&(R.preventDefault(),m(S=>Math.min(100,S+5))))},w=C.height>0?C.width/C.height:1.5;let T=u.width,L=u.height;u.width>0&&u.height>0&&(u.width/u.height>w?(L=u.height,T=Math.round(L*w)):(T=u.width,L=Math.round(T/w)));const U=!!F&&!p&&!i;return y.jsx("div",{className:"minimal-stage",ref:g,children:y.jsxs("div",{ref:s,className:`minimal-photo-frame ${U?"is-split":""} ${t?"is-dragging":""}`,style:{width:T>0?`${T}px`:void 0,height:L>0?`${L}px`:void 0},role:U?"slider":void 0,tabIndex:U?0:void 0,"aria-label":U?"Before and after comparison. Drag or press Left and Right arrow keys.":void 0,"aria-valuemin":U?0:void 0,"aria-valuemax":U?100:void 0,"aria-valuenow":U?Math.round(a):void 0,onKeyDown:b,onPointerDown:R=>{U&&(e(!0),x(R.clientX))},children:[y.jsxs("div",{className:"photo-zoom-inner",style:{transform:o?"scale(1.85)":"scale(1)"},children:[y.jsx("canvas",{ref:l,className:"photo-layer"}),F&&y.jsx("canvas",{ref:n,className:"photo-layer",style:{opacity:p||i?0:1,clipPath:U?`inset(0 0 0 ${a}%)`:"inset(0 0 0 0)"}})]}),p&&y.jsxs("div",{className:"scan-overlay",role:"status","aria-live":"polite",children:[y.jsx("div",{className:"scan-beam"}),f&&y.jsx("div",{className:"scan-pill",children:f})]}),U&&y.jsxs(y.Fragment,{children:[y.jsx("div",{className:"split-line",style:{left:`${a}%`},"aria-hidden":"true",children:y.jsx("div",{className:"split-handle",children:y.jsx(zt,{size:15})})}),y.jsx("span",{className:"corner-tag tag-left",style:{opacity:a<14?0:1},children:"Before"}),y.jsx("span",{className:"corner-tag tag-right",style:{opacity:a>86?0:1},children:"After"})]}),i&&y.jsx("span",{className:"corner-tag tag-left",children:"Original"}),F&&!p&&y.jsxs("div",{className:"stage-micro-tools",onPointerDown:R=>R.stopPropagation(),children:[y.jsxs("button",{type:"button",className:`stage-micro-btn ${i?"active":""}`,onPointerDown:()=>r(!0),onPointerUp:()=>r(!1),onPointerLeave:()=>r(!1),onKeyDown:R=>{(R.key===" "||R.key==="Enter")&&r(!0)},onKeyUp:R=>{(R.key===" "||R.key==="Enter")&&r(!1)},title:"Hold to view original (or hold \\)",children:[y.jsx(br,{size:13,"aria-hidden":"true"}),y.jsx("span",{children:"Original"})]}),y.jsxs("button",{type:"button","aria-pressed":o,className:`stage-micro-btn ${o?"active":""}`,onClick:()=>c(R=>!R),title:o?"Reset zoom to 1×":"Inspect fine detail at 2×",children:[o?y.jsx(Qr,{size:13,"aria-hidden":"true"}):y.jsx(Kr,{size:13,"aria-hidden":"true"}),y.jsx("span",{children:o?"Fit":"Zoom 2×"})]})]})]})})},an=[{id:"topaz-pro",nameByProvider:{replicate:"Topaz Photo AI",fal:"Topaz Photo AI"},badge:"Best Overall",detailsByProvider:{replicate:"Commercial industry standard — natural face recovery + Low-Res V2 photo restoration (beats Remini on face realism).",fal:"Topaz Labs Low-Res V2 restoration with dedicated face enhancement — razor-sharp & faithful to identity."},supportsFidelity:!0,supportsFaceToggle:!0,supportsBackgroundToggle:!1,supportsUpscale:!0},{id:"crystal-seedvr",nameByProvider:{replicate:"Crystal Portrait HD",fal:"SeedVR2 Diffusion"},badge:"Next-Gen AI",detailsByProvider:{replicate:"Next-gen portrait & skin texture upscaler — preserves real skin pores & eyelashes with zero plastic look.",fal:"ByteDance SeedVR2 Diffusion Transformer — SOTA 2025/2026 micro-texture, hair & compression artifact restoration."},supportsFidelity:!0,supportsFaceToggle:!1,supportsBackgroundToggle:!1,supportsUpscale:!0},{id:"recraft-crisp",nameByProvider:{replicate:"Recraft Crisp HD",fal:"Recraft Crisp HD"},badge:"Citrus Speed",detailsByProvider:{replicate:"Ultra-fast, flat ~$0.004/photo — clean, true-to-source sharpness without AI hallucination.",fal:"Ultra-fast, flat ~$0.004/photo — clean Citrus-style sharpness for everyday photos & text."},supportsFidelity:!1,supportsFaceToggle:!1,supportsBackgroundToggle:!1,supportsUpscale:!1},{id:"codeformer",nameByProvider:{replicate:"CodeFormer Face Rescue",fal:"CodeFormer Face Rescue"},badge:"Extreme Blur",detailsByProvider:{replicate:"Classic Remini-style blind face reconstruction + Real-ESRGAN background for heavily blurred or old family photos.",fal:"Classic Remini-style blind face reconstruction + Real-ESRGAN background for severely degraded portraits."},supportsFidelity:!0,supportsFaceToggle:!1,supportsBackgroundToggle:!0,supportsUpscale:!0}],xt="imageup_cloud_key_";function Je(C){try{return localStorage.getItem(`${xt}${C}`)||""}catch{return""}}function sn(C,F){try{const p=F.trim();p?localStorage.setItem(`${xt}${C}`,p):localStorage.removeItem(`${xt}${C}`)}catch{}}async function on(){try{const C=await fetch("/api/status");return C.ok?await C.json():{replicateConfigured:!1,falConfigured:!1}}catch{return{replicateConfigured:!1,falConfigured:!1}}}function ln(C,F=1536){const p=Math.min(1,F/Math.max(C.width,C.height)),f=Math.max(1,Math.round(C.width*p)),g=Math.max(1,Math.round(C.height*p)),s=document.createElement("canvas");s.width=f,s.height=g;const l=s.getContext("2d");return l.imageSmoothingEnabled=!0,l.imageSmoothingQuality="high",l.drawImage(C,0,0,f,g),s.toDataURL("image/jpeg",.92)}function cn(C){return new Promise((F,p)=>{const f=new Image;f.onload=()=>{const g=document.createElement("canvas");g.width=f.naturalWidth,g.height=f.naturalHeight,g.getContext("2d").drawImage(f,0,0),F(g)},f.onerror=()=>p(new Error("Could not decode restored cloud image.")),f.src=C})}async function un(C){const F=ln(C.sourceCanvas),p={"Content-Type":"application/json"},f=(C.apiKeyOverride??Je(C.provider)).trim();f&&(p["X-Provider-Key"]=f);const g=await fetch("/api/enhance",{method:"POST",headers:p,signal:C.signal,body:JSON.stringify({provider:C.provider,model:C.model,imageDataUri:F,fidelity:C.fidelity,upscale:C.upscale,faceEnhance:C.faceEnhance,backgroundEnhance:C.backgroundEnhance})}),s=await g.json().catch(()=>({}));if(!g.ok||!s.imageDataUri)throw g.status===404||g.status===405?new Error("Cloud Pro AI needs the ImageUP server (npm run dev). This hosted version runs the local GPU engine only — set Engine to Auto or Local GPU in Settings."):new Error(s.error||`Cloud enhancement failed (HTTP ${g.status}).`);const l=await cn(s.imageDataUri);return{canvas:l,width:l.width,height:l.height,provider:s.provider||C.provider,modelName:s.modelName||"Cloud GPU AI",durationMs:s.durationMs||0}}const Ie={exposure:0,contrast:0,highlights:0,shadows:0,whites:0,blacks:0,vibrance:0,saturation:0,temperature:0,tint:0,clarity:0,sharpen:0,denoise:0,vignette:0,fade:0,monochrome:!1};function lt(C,F,p){return Math.round(Math.max(F,Math.min(p,C)))}const bt=[{id:"citrus-hd",name:"1-Tap HD",tagline:"True-brightness denoise, unblur & 2×/4× HD clarity",badge:"True Tone",accent:"#fb923c",denoise:.14,unblur:.8,clarity:.3,defaultScale:2,preserveBrightness:!0,buildTone:()=>({...Ie})},{id:"unblur-crisp",name:"Unblur & Crisp",tagline:"Recovers soft focus & fine detail without changing exposure",badge:"Sharpest",accent:"#22d3ee",denoise:.22,unblur:.94,clarity:.38,defaultScale:2,preserveBrightness:!0,buildTone:()=>({...Ie})},{id:"portrait-natural",name:"Portrait Natural",tagline:"Clean skin grain & crisp eyes while keeping original lighting",accent:"#f472b6",denoise:.52,unblur:.46,clarity:.14,defaultScale:2,preserveBrightness:!0,buildTone:()=>({...Ie})},{id:"lowlight-clean",name:"Low-Light Lift",tagline:"Strips heavy night grain & deliberately lifts dark shadows",accent:"#a78bfa",denoise:.78,unblur:.46,clarity:.22,defaultScale:2,preserveBrightness:!1,buildTone:C=>({...Ie,exposure:C?lt(C.settings.exposure+18,12,42):28,contrast:10,highlights:-26,shadows:52,whites:10,blacks:-4,temperature:C?lt(C.settings.temperature*.6,-14,14):0,vibrance:18})},{id:"vivid-pop",name:"Vivid Social",tagline:"Rich colors & punchy contrast for feeds",accent:"#facc15",denoise:.3,unblur:.7,clarity:.38,defaultScale:2,preserveBrightness:!1,buildTone:C=>({...Ie,exposure:C?lt(C.settings.exposure*.8+4,-14,24):6,contrast:22,highlights:-16,shadows:18,whites:12,blacks:-10,temperature:C?lt(C.settings.temperature*.7+4,-12,18):4,vibrance:32,saturation:8})},{id:"original",name:"Original",tagline:"Unedited source photo",accent:"#71717a",denoise:0,unblur:0,clarity:0,defaultScale:1,preserveBrightness:!1,buildTone:()=>({...Ie})}];function hn(C){return bt.find(F=>F.id===C)??bt[0]}function fn(C,F,p,f,g=0,s=0,l=0,n=0){if(C.id==="original"&&s===0&&l===0&&n===0)return{scale:F,denoise:0,unblur:0,clarity:0,strength:p,tone:f};const u=Math.min(1,Math.max(C.denoise,.12+g*.82)*p+l/100);return{scale:F,denoise:u,unblur:Math.min(1,C.unblur*p+s/100),clarity:Math.min(1,C.clarity*p+n/100),strength:p,tone:f,preserveBrightness:C.preserveBrightness}}const dn=({open:C,onClose:F,cloudStatus:p,enginePref:f,onEnginePrefChange:g,provider:s,onProviderChange:l,cloudModel:n,onCloudModelChange:u,upscale:d,onUpscaleChange:a,fidelity:m,onFidelityChange:t,localMode:e,onLocalModeChange:i,exportFormat:r,onExportFormatChange:o,onKeyChanged:c})=>{const x=K.useRef(null),b=K.useId(),w=K.useId(),[T,L]=K.useState(()=>Je(s)),[U,R]=K.useState(!1);K.useEffect(()=>{L(Je(s)),R(!1)},[s,C]),K.useEffect(()=>{const A=x.current;A&&(C&&!A.open?A.showModal():!C&&A.open&&A.close())},[C]);const S=s==="replicate"?p.replicateConfigured:p.falConfigured,M=Je(s),W=S||!!M,k=A=>{A.preventDefault(),sn(s,T.trim()),R(!0),c(),setTimeout(()=>R(!1),1800)};return y.jsx("dialog",{ref:x,className:"settings-dialog","aria-labelledby":"settings-dialog-title",onCancel:A=>{A.preventDefault(),F()},onMouseDown:A=>{A.target===x.current&&F()},children:y.jsxs("div",{className:"drawer-panel",children:[y.jsxs("div",{className:"drawer-header",children:[y.jsxs("div",{children:[y.jsx("h2",{id:"settings-dialog-title",children:"Settings"}),y.jsx("p",{children:"Engine, Cloud Pro AI key, upscale size, and export format."})]}),y.jsx("button",{type:"button",className:"icon-btn",onClick:F,"aria-label":"Close settings",children:y.jsx(ft,{size:18})})]}),y.jsxs("div",{className:"drawer-body",children:[y.jsxs("section",{className:"drawer-section",children:[y.jsx("h3",{className:"drawer-heading",children:"Enhancement engine"}),y.jsxs("div",{className:"segmented-control",role:"group","aria-label":"Enhancement engine",children:[y.jsx("button",{type:"button","aria-pressed":f==="auto"||f==="ai",className:`seg-btn ${f==="auto"||f==="ai"?"active":""}`,onClick:()=>g("auto"),children:"AI Face + HD"}),y.jsx("button",{type:"button","aria-pressed":f==="local",className:`seg-btn ${f==="local"?"active":""}`,onClick:()=>g("local"),children:"Fast WebGL2"}),y.jsx("button",{type:"button","aria-pressed":f==="cloud",className:`seg-btn ${f==="cloud"?"active":""}`,onClick:()=>g("cloud"),children:"Cloud Pro AI"})]}),y.jsx("p",{className:"drawer-help",children:f==="auto"||f==="ai"?W?"Uses Cloud Pro AI when connected, or in-browser GFPGAN v1.4 + Real-ESRGAN v3.":"Runs Real-ESRGAN v3 + GFPGAN v1.4 Face AI + StableSR Wavelet brightness lock directly in your browser (models cached once).":f==="local"?"Instant sub-second WebGL2 GPU denoise + Neural CNN without downloading large face models.":"Always uses Replicate or fal.ai for Topaz, Crystal, SeedVR2, or CodeFormer."})]}),y.jsxs("section",{className:"drawer-section",children:[y.jsxs("div",{className:"drawer-label-row",children:[y.jsxs("h3",{className:"drawer-heading",children:[y.jsx(Nt,{size:14,"aria-hidden":"true"}),y.jsx("span",{children:"Cloud Pro AI"})]}),y.jsx("span",{className:`drawer-pill ${W?"ready":""}`,children:S?"From .env":M?"Key saved":"Not configured"})]}),y.jsxs("div",{className:"provider-pills",role:"group","aria-label":"Cloud provider",children:[y.jsx("button",{type:"button","aria-pressed":s==="replicate",className:`provider-pill ${s==="replicate"?"active":""}`,onClick:()=>l("replicate"),children:"Replicate"}),y.jsx("button",{type:"button","aria-pressed":s==="fal",className:`provider-pill ${s==="fal"?"active":""}`,onClick:()=>l("fal"),children:"fal.ai"})]}),y.jsxs("form",{className:"key-form",onSubmit:k,children:[y.jsx("label",{htmlFor:b,className:"field-label",children:s==="replicate"?"Replicate API token":"fal.ai API key"}),y.jsxs("div",{className:"key-form-row",children:[y.jsx("input",{id:b,type:"password",value:T,onChange:A=>L(A.target.value),placeholder:s==="replicate"?"r8_...":"key_id:key_secret",className:"key-input",autoComplete:"off"}),y.jsx("button",{type:"submit",className:"key-save-btn",children:U?"Saved":"Save"})]}),y.jsxs("div",{className:"key-links",children:[y.jsxs("a",{href:s==="replicate"?"https://replicate.com/account/api-tokens":"https://fal.ai/dashboard/keys",target:"_blank",rel:"noreferrer",children:[y.jsx(Cr,{size:12,"aria-hidden":"true"}),y.jsxs("span",{children:["Get ",s==="replicate"?"Replicate":"fal.ai"," key"]}),y.jsx(vr,{size:11,"aria-hidden":"true"})]}),y.jsx("span",{className:"key-hint",children:"Saved in browser storage"})]})]}),y.jsx("div",{className:"drawer-model-grid",children:an.map(A=>y.jsxs("button",{type:"button","aria-pressed":n===A.id,className:`drawer-model-btn ${n===A.id?"active":""}`,onClick:()=>u(A.id),children:[y.jsxs("div",{className:"drawer-model-top",children:[y.jsx("span",{children:A.nameByProvider[s]}),y.jsx("span",{className:"remini-badge",children:A.badge})]}),y.jsx("span",{className:"drawer-model-sub",children:A.detailsByProvider[s]})]},A.id))}),y.jsxs("div",{className:"drawer-slider-block",children:[y.jsxs("div",{className:"field-row",children:[y.jsx("label",{htmlFor:w,className:"field-label",children:"Face identity fidelity"}),y.jsxs("span",{className:"mono-value",children:[Math.round(m*100),"%"]})]}),y.jsx("input",{id:w,type:"range",min:.2,max:1,step:.05,value:m,onChange:A=>t(parseFloat(A.target.value)),className:"studio-slider"})]})]}),y.jsxs("section",{className:"drawer-section",children:[y.jsxs("h3",{className:"drawer-heading",children:[y.jsx(Zr,{size:14,"aria-hidden":"true"}),y.jsx("span",{children:"Local GPU look"})]}),y.jsx("div",{className:"drawer-chip-row",role:"group","aria-label":"Local GPU look",children:bt.filter(A=>A.id!=="original").map(A=>y.jsx("button",{type:"button","aria-pressed":e===A.id,className:`drawer-chip ${e===A.id?"active":""}`,onClick:()=>i(A.id),children:A.name},A.id))})]}),y.jsxs("section",{className:"drawer-section",children:[y.jsxs("h3",{className:"drawer-heading",children:[y.jsx(Pt,{size:14,"aria-hidden":"true"}),y.jsx("span",{children:"Output"})]}),y.jsxs("div",{className:"drawer-two-col",children:[y.jsxs("div",{children:[y.jsx("div",{className:"drawer-sub-label",children:"Upscale factor"}),y.jsxs("div",{className:"segmented-control segmented-2",role:"group","aria-label":"Upscale factor",children:[y.jsx("button",{type:"button","aria-pressed":d===2,className:`seg-btn ${d===2?"active":""}`,onClick:()=>a(2),children:"2× HD"}),y.jsx("button",{type:"button","aria-pressed":d===4,className:`seg-btn ${d===4?"active":""}`,onClick:()=>a(4),children:"4× Ultra"})]})]}),y.jsxs("div",{children:[y.jsx("div",{className:"drawer-sub-label",children:"File format"}),y.jsx("div",{className:"segmented-control",role:"group","aria-label":"Download format",children:[{v:"image/jpeg",l:"JPG"},{v:"image/png",l:"PNG"},{v:"image/webp",l:"WebP"}].map(A=>y.jsx("button",{type:"button","aria-pressed":r===A.v,className:`seg-btn ${r===A.v?"active":""}`,onClick:()=>o(A.v),children:A.l},A.v))})]})]})]})]})]})})},Ge=`#version 300 es
precision highp float;
const vec2 POS[3] = vec2[](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`,mn=`#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uTexelSize;
uniform float uDenoise;
in vec2 vUv;
out vec4 fragColor;

vec3 rgbToYcbcr(vec3 c) {
  float y  =  0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
  float cb = -0.168736 * c.r - 0.331264 * c.g + 0.5 * c.b;
  float cr =  0.5 * c.r - 0.418688 * c.g - 0.081312 * c.b;
  return vec3(y, cb, cr);
}

vec3 ycbcrToRgb(vec3 ycc) {
  float r = ycc.x + 1.402 * ycc.z;
  float g = ycc.x - 0.344136 * ycc.y - 0.714136 * ycc.z;
  float b = ycc.x + 1.772 * ycc.y;
  return clamp(vec3(r, g, b), 0.0, 1.0);
}

void main() {
  vec4 center = texture(uTex, vUv);
  if (uDenoise <= 0.005) {
    fragColor = center;
    return;
  }

  vec3 cYcc = rgbToYcbcr(center.rgb);

  // Fetch the 7x7 neighborhood ONCE (49 taps vs 225 taps = 4.6x fewer texture fetches)
  // and keep chroma for the inner 5x5 search window.
  float lum[49];
  vec2 cbcr[25];
  for (int oy = -3; oy <= 3; oy++) {
    int gy = oy + 3;
    for (int ox = -3; ox <= 3; ox++) {
      int gx = ox + 3;
      vec3 rgb = (ox == 0 && oy == 0)
        ? center.rgb
        : texture(uTex, vUv + vec2(float(ox), float(oy)) * uTexelSize).rgb;
      float y = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
      lum[gy * 7 + gx] = y;
      if (ox >= -2 && ox <= 2 && oy >= -2 && oy <= 2) {
        cbcr[(oy + 2) * 5 + (ox + 2)] = vec2(
          -0.168736 * rgb.r - 0.331264 * rgb.g + 0.5 * rgb.b,
           0.5 * rgb.r - 0.418688 * rgb.g - 0.081312 * rgb.b
        );
      }
    }
  }

  // Center 3x3 luminance patch from cached 7x7 grid
  float cp0 = lum[16], cp1 = lum[17], cp2 = lum[18];
  float cp3 = lum[23], cp4 = lum[24], cp5 = lum[25];
  float cp6 = lum[30], cp7 = lum[31], cp8 = lum[32];

  // Tight noise-calibrated NLM filter parameter h
  float hY = mix(0.018, 0.072, uDenoise);
  float invHSq = 1.0 / (hY * hY);
  float sigmaC = mix(0.055, 0.18, uDenoise);
  float invTwoSigCSq = 0.5 / (sigmaC * sigmaC);

  float ySum = cYcc.x * 0.45;
  float yWSum = 0.45;
  vec2 cSum = cYcc.yz * 0.5;
  float cWSum = 0.5;

  // 5x5 search window comparing 3x3 patches purely from local cache (zero extra texture reads)
  for (int sy = -2; sy <= 2; sy++) {
    int gy = sy + 3;
    for (int sx = -2; sx <= 2; sx++) {
      if (sx == 0 && sy == 0) continue;

      int base = gy * 7 + (sx + 3);
      float d0 = lum[base - 8] - cp0;
      float d1 = lum[base - 7] - cp1;
      float d2 = lum[base - 6] - cp2;
      float d3 = lum[base - 1] - cp3;
      float d4 = lum[base    ] - cp4;
      float d5 = lum[base + 1] - cp5;
      float d6 = lum[base + 6] - cp6;
      float d7 = lum[base + 7] - cp7;
      float d8 = lum[base + 8] - cp8;

      float patchDistSq =
        (d4 * d4) * 0.24 +
        (d1 * d1 + d3 * d3 + d5 * d5 + d7 * d7) * 0.12 +
        (d0 * d0 + d2 * d2 + d6 * d6 + d8 * d8) * 0.07;

      float spatialW = exp(-float(sx * sx + sy * sy) * 0.12);
      float wY = spatialW * exp(-patchDistSq * invHSq);

      float qY = lum[base];
      ySum += qY * wY;
      yWSum += wY;

      vec2 qC = cbcr[(sy + 2) * 5 + (sx + 2)];
      vec2 dC = qC - cYcc.yz;
      float wC = spatialW * exp(-patchDistSq * (invHSq * 0.45) - dot(dC, dC) * invTwoSigCSq);
      cSum += qC * wC;
      cWSum += wC;
    }
  }

  vec3 cleanYcc = vec3(ySum / yWSum, cSum / cWSum);
  vec3 cleanRgb = ycbcrToRgb(cleanYcc);

  float blendAmt = smoothstep(0.0, 0.22, uDenoise);
  fragColor = vec4(mix(center.rgb, cleanRgb, blendAmt), center.a);
}
`,pn=`#version 300 es
precision highp float;
uniform sampler2D uObserved;
uniform sampler2D uEstimate;
uniform vec2 uTexelSize;
uniform float uAmount;
in vec2 vUv;
out vec4 fragColor;

float luma(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

// Mathematically exact [1,2,1; 2,4,2; 1,2,1]/16 kernel in 4 bilinear taps instead of 9
vec3 blur3x3(sampler2D tex, vec2 uv, vec2 ts) {
  vec2 h = ts * 0.5;
  return (
    texture(tex, uv + vec2(-h.x, -h.y)).rgb +
    texture(tex, uv + vec2( h.x, -h.y)).rgb +
    texture(tex, uv + vec2(-h.x,  h.y)).rgb +
    texture(tex, uv + vec2( h.x,  h.y)).rgb
  ) * 0.25;
}

float sobelMagnitude(sampler2D tex, vec2 uv, vec2 ts) {
  float nw = luma(texture(tex, uv + vec2(-ts.x, -ts.y)).rgb);
  float n  = luma(texture(tex, uv + vec2( 0.0,  -ts.y)).rgb);
  float ne = luma(texture(tex, uv + vec2( ts.x, -ts.y)).rgb);
  float w  = luma(texture(tex, uv + vec2(-ts.x,  0.0)).rgb);
  float e  = luma(texture(tex, uv + vec2( ts.x,  0.0)).rgb);
  float sw = luma(texture(tex, uv + vec2(-ts.x,  ts.y)).rgb);
  float s  = luma(texture(tex, uv + vec2( 0.0,   ts.y)).rgb);
  float se = luma(texture(tex, uv + vec2( ts.x,  ts.y)).rgb);

  float gx = (ne + 2.0 * e + se) - (nw + 2.0 * w + sw);
  float gy = (sw + 2.0 * s + se) - (nw + 2.0 * n + ne);
  return length(vec2(gx, gy)) * 0.25;
}

void main() {
  vec4 est = texture(uEstimate, vUv);
  if (uAmount <= 0.05) {
    fragColor = est;
    return;
  }

  // Strictly gate optical unblur to coherent edges (never amplify flat-area noise)
  float edge = sobelMagnitude(uEstimate, vUv, uTexelSize);
  float edgeGate = smoothstep(0.045, 0.14, edge);
  if (edgeGate <= 0.001) {
    fragColor = est;
    return;
  }

  vec2 offsets[5] = vec2[](
    vec2( 0.0,  0.0),
    vec2( 0.0, -1.0),
    vec2( 0.0,  1.0),
    vec2(-1.0,  0.0),
    vec2( 1.0,  0.0)
  );
  float weights[5] = float[](0.40, 0.15, 0.15, 0.15, 0.15);

  vec3 corr = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    vec2 p = vUv + offsets[i] * uTexelSize;
    vec3 obs = texture(uObserved, p).rgb + vec3(0.02);
    vec3 blurredEst = blur3x3(uEstimate, p, uTexelSize) + vec3(0.02);
    vec3 ratio = clamp(obs / blurredEst, vec3(0.72), vec3(1.38));
    corr += ratio * weights[i];
  }

  vec3 updated = clamp(est.rgb * corr, 0.0, 1.0);
  fragColor = vec4(mix(est.rgb, updated, uAmount * 0.65 * edgeGate), est.a);
}
`,gn=`#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uInputSize;
in vec2 vUv;
out vec4 fragColor;

float getLuma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

float lanczosWeight(float d2, float lob) {
  float x = clamp(d2, 0.0, 4.0);
  float w1 = (25.0 / 16.0) * pow(0.4 * x - 1.0, 2.0) - (25.0 / 16.0 - 1.0);
  float w2 = pow(lob * x - 1.0, 2.0);
  return w1 * w2;
}

void main() {
  vec2 invSize = 1.0 / uInputSize;
  vec2 pp = vUv * uInputSize - 0.5;
  vec2 fp = floor(pp);
  vec2 f = pp - fp;
  vec2 baseUv = (fp + 0.5) * invSize;

  vec4 b  = texture(uTex, baseUv + vec2( 0.0, -1.0) * invSize);
  vec4 c  = texture(uTex, baseUv + vec2( 1.0, -1.0) * invSize);
  vec4 e  = texture(uTex, baseUv + vec2(-1.0,  0.0) * invSize);
  vec4 f0 = texture(uTex, baseUv + vec2( 0.0,  0.0) * invSize);
  vec4 g  = texture(uTex, baseUv + vec2( 1.0,  0.0) * invSize);
  vec4 h  = texture(uTex, baseUv + vec2( 2.0,  0.0) * invSize);
  vec4 i  = texture(uTex, baseUv + vec2(-1.0,  1.0) * invSize);
  vec4 j  = texture(uTex, baseUv + vec2( 0.0,  1.0) * invSize);
  vec4 k  = texture(uTex, baseUv + vec2( 1.0,  1.0) * invSize);
  vec4 l  = texture(uTex, baseUv + vec2( 2.0,  1.0) * invSize);
  vec4 n  = texture(uTex, baseUv + vec2( 0.0,  2.0) * invSize);
  vec4 o  = texture(uTex, baseUv + vec2( 1.0,  2.0) * invSize);

  float bL = getLuma(b.rgb), cL = getLuma(c.rgb);
  float eL = getLuma(e.rgb), fL = getLuma(f0.rgb), gL = getLuma(g.rgb), hL = getLuma(h.rgb);
  float iL = getLuma(i.rgb), jL = getLuma(j.rgb), kL = getLuma(k.rgb), lL = getLuma(l.rgb);
  float nL = getLuma(n.rgb), oL = getLuma(o.rgb);

  vec2 dir = vec2(0.0);
  float len = 0.0;

  float wf = (1.0 - f.x) * (1.0 - f.y);
  dir += vec2(gL - eL, jL - bL) * wf;
  len += (max(abs(gL - fL), abs(fL - eL)) + max(abs(jL - fL), abs(fL - bL))) * wf;

  float wg = f.x * (1.0 - f.y);
  dir += vec2(hL - fL, kL - cL) * wg;
  len += (max(abs(hL - gL), abs(gL - fL)) + max(abs(kL - gL), abs(gL - cL))) * wg;

  float wj = (1.0 - f.x) * f.y;
  dir += vec2(kL - iL, nL - fL) * wj;
  len += (max(abs(kL - jL), abs(jL - iL)) + max(abs(nL - jL), abs(jL - fL))) * wj;

  float wk = f.x * f.y;
  dir += vec2(lL - jL, oL - gL) * wk;
  len += (max(abs(lL - kL), abs(kL - jL)) + max(abs(oL - kL), abs(kL - gL))) * wk;

  float dirLen = length(dir);
  dir = dirLen > 1e-4 ? dir / dirLen : vec2(1.0, 0.0);

  float edgeStrength = clamp(len * 1.85, 0.0, 1.0);
  float stretch = 1.0 + edgeStrength * 0.85;
  vec2 scale = vec2(1.0 / stretch, stretch);
  float lob = mix(0.25, 0.44, edgeStrength);

  vec2 offsets[12] = vec2[](
    vec2( 0.0, -1.0), vec2( 1.0, -1.0),
    vec2(-1.0,  0.0), vec2( 0.0,  0.0), vec2( 1.0,  0.0), vec2( 2.0,  0.0),
    vec2(-1.0,  1.0), vec2( 0.0,  1.0), vec2( 1.0,  1.0), vec2( 2.0,  1.0),
    vec2( 0.0,  2.0), vec2( 1.0,  2.0)
  );
  vec3 colors[12] = vec3[](
    b.rgb, c.rgb,
    e.rgb, f0.rgb, g.rgb, h.rgb,
    i.rgb, j.rgb, k.rgb, l.rgb,
    n.rgb, o.rgb
  );

  vec3 accum = vec3(0.0);
  float wTotal = 0.0;
  for (int t = 0; t < 12; t++) {
    vec2 v = offsets[t] - f;
    float u = v.x * dir.x + v.y * dir.y;
    float wPerp = -v.x * dir.y + v.y * dir.x;
    vec2 scaled = vec2(u * scale.y, wPerp * scale.x);
    float wt = lanczosWeight(dot(scaled, scaled), lob);
    accum += colors[t] * wt;
    wTotal += wt;
  }

  vec3 color = accum / max(wTotal, 1e-5);
  vec3 min4 = min(min(f0.rgb, g.rgb), min(j.rgb, k.rgb));
  vec3 max4 = max(max(f0.rgb, g.rgb), max(j.rgb, k.rgb));
  color = clamp(color, min4, max4);

  float alpha = mix(mix(f0.a, g.a, f.x), mix(j.a, k.a, f.x), f.y);
  fragColor = vec4(color, alpha);
}
`,vn=`#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uTexelSize;

uniform float uUnblur;
uniform float uClarity;
uniform float uExposure;
uniform float uContrast;
uniform float uHighlights;
uniform float uShadows;
uniform float uWhites;
uniform float uBlacks;
uniform float uVibrance;
uniform float uSaturation;
uniform float uTemperature;
uniform float uTint;
uniform float uVignette;
uniform float uFade;
uniform float uMonochrome;
uniform float uStrength;

in vec2 vUv;
out vec4 fragColor;

float getLuma(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

vec3 sampleRingBlur(vec2 uv, vec2 r) {
  return
    texture(uTex, uv + vec2(-r.x, -r.y)).rgb * 0.075 +
    texture(uTex, uv + vec2( 0.0, -r.y)).rgb * 0.125 +
    texture(uTex, uv + vec2( r.x, -r.y)).rgb * 0.075 +
    texture(uTex, uv + vec2(-r.x,  0.0)).rgb * 0.125 +
    texture(uTex, uv).rgb * 0.20 +
    texture(uTex, uv + vec2( r.x,  0.0)).rgb * 0.125 +
    texture(uTex, uv + vec2(-r.x,  r.y)).rgb * 0.075 +
    texture(uTex, uv + vec2( 0.0,  r.y)).rgb * 0.125 +
    texture(uTex, uv + vec2( r.x,  r.y)).rgb * 0.075;
}

float sobelEdge(vec2 uv, vec2 ts) {
  float nw = getLuma(texture(uTex, uv + vec2(-ts.x, -ts.y)).rgb);
  float n  = getLuma(texture(uTex, uv + vec2( 0.0,  -ts.y)).rgb);
  float ne = getLuma(texture(uTex, uv + vec2( ts.x, -ts.y)).rgb);
  float w  = getLuma(texture(uTex, uv + vec2(-ts.x,  0.0)).rgb);
  float e  = getLuma(texture(uTex, uv + vec2( ts.x,  0.0)).rgb);
  float sw = getLuma(texture(uTex, uv + vec2(-ts.x,  ts.y)).rgb);
  float s  = getLuma(texture(uTex, uv + vec2( 0.0,   ts.y)).rgb);
  float se = getLuma(texture(uTex, uv + vec2( ts.x,  ts.y)).rgb);
  float gx = (ne + 2.0 * e + se) - (nw + 2.0 * w + sw);
  float gy = (sw + 2.0 * s + se) - (nw + 2.0 * n + ne);
  return length(vec2(gx, gy)) * 0.25;
}

vec3 applyEdgeGatedRCAS(vec3 center, vec2 uv, vec2 ts, float amount) {
  if (amount <= 0.005) return center;

  // Protect flat/smooth surfaces from grain while letting fine textures (hair/ripples/eyes) sharpen crisply
  float edge = sobelEdge(uv, ts * 1.25);
  float edgeMask = smoothstep(0.016, 0.068, edge);
  if (edgeMask <= 0.001) return center;

  vec3 n = texture(uTex, uv + vec2( 0.0, -ts.y)).rgb;
  vec3 s = texture(uTex, uv + vec2( 0.0,  ts.y)).rgb;
  vec3 w = texture(uTex, uv + vec2(-ts.x,  0.0)).rgb;
  vec3 e = texture(uTex, uv + vec2( ts.x,  0.0)).rgb;

  vec3 minRGB = min(min(n, s), min(w, e));
  vec3 maxRGB = max(max(n, s), max(w, e));
  vec3 minAll = min(minRGB, center);
  vec3 maxAll = max(maxRGB, center);

  vec3 hitMin = minAll / max(4.0 * maxRGB, vec3(1e-4));
  vec3 hitMax = (1.0 - maxAll) / max(4.0 * minRGB - 4.0, vec3(-1e-4));
  vec3 lobeRGB = max(-hitMin, hitMax);
  float lobe = max(-0.24, min(max(lobeRGB.r, max(lobeRGB.g, lobeRGB.b)), 0.0)) * amount * edgeMask;

  float rcpL = 1.0 / (4.0 * lobe + 1.0);
  return clamp((lobe * (n + s + w + e) + center) * rcpL, 0.0, 1.0);
}

void main() {
  vec4 rawSample = texture(uTex, vUv);
  vec3 rgb = applyEdgeGatedRCAS(rawSample.rgb, vUv, uTexelSize, uUnblur);

  // Dual-Scale Texture + Macro Local Contrast (restores crisp fine detail + DSLR depth without noise)
  if (uClarity > 0.005) {
    vec3 blurFine = sampleRingBlur(vUv, uTexelSize * 3.0);
    vec3 blurWide = sampleRingBlur(vUv, uTexelSize * 12.0);
    float lum = getLuma(rgb);
    float fineDelta = lum - getLuma(blurFine);
    float wideDelta = lum - getLuma(blurWide);
    float fineGate = smoothstep(0.014, 0.055, abs(fineDelta));
    float macroGate = smoothstep(0.010, 0.05, abs(wideDelta));
    float midMask = 4.0 * lum * (1.0 - lum);
    float boost = (fineDelta * 0.50 * fineGate + wideDelta * 0.50 * macroGate) * uClarity * 0.78 * midMask;
    rgb = clamp(rgb + vec3(boost), 0.0, 1.0);
  }

  // Exposure + White Balance
  float expMult = pow(2.0, uExposure * 1.25);
  float temp = uTemperature * 0.20;
  float tint = uTint * 0.14;
  vec3 wb = vec3(1.0 + temp + tint * 0.35, 1.0 - tint * 0.7, 1.0 - temp + tint * 0.35);
  rgb *= expMult * wb;

  // Shadows & Highlights
  if (abs(uShadows) > 0.001 || abs(uHighlights) > 0.001) {
    float lum = clamp(getLuma(rgb), 0.0, 1.0);
    float shadowMask = pow(1.0 - lum, 2.2);
    float highlightMask = pow(lum, 2.0);
    float delta = (uShadows * 0.62) * shadowMask * (0.35 + lum * 0.65) + (uHighlights * 0.52) * highlightMask;
    rgb += vec3(delta);
  }

  // Whites & Blacks
  if (abs(uWhites) > 0.001 || abs(uBlacks) > 0.001) {
    float blackPt = -uBlacks * 0.11;
    float whitePt = 1.0 - uWhites * 0.11;
    rgb = (rgb - blackPt) / max(0.18, whitePt - blackPt);
  }

  // Contrast
  if (abs(uContrast) > 0.001) {
    float slope = tan((uContrast * 0.42 + 1.0) * 0.78539816);
    rgb = (rgb - 0.5) * slope + 0.5;
  }

  rgb = clamp(rgb, 0.0, 1.0);

  // Color: Monochrome OR Skin-Aware Vibrance + Saturation
  float lum = getLuma(rgb);
  if (uMonochrome > 0.5) {
    float bw = clamp(dot(rgb, vec3(0.32, 0.57, 0.11)), 0.0, 1.0);
    rgb = vec3(bw);
  } else {
    if (abs(uVibrance) > 0.001) {
      float maxC = max(rgb.r, max(rgb.g, rgb.b));
      float minC = min(rgb.r, min(rgb.g, rgb.b));
      float sat = maxC > 0.0 ? (maxC - minC) / maxC : 0.0;
      float skinWeight = (rgb.r > rgb.g && rgb.g > rgb.b) ? 0.62 : 1.0;
      float vBoost = uVibrance * 0.82 * (1.0 - sat) * skinWeight;
      rgb = mix(vec3(lum), rgb, 1.0 + vBoost);
    }
    if (abs(uSaturation) > 0.001) {
      rgb = mix(vec3(lum), rgb, 1.0 + uSaturation);
    }
  }

  if (uFade > 0.001) {
    float lift = uFade * 0.15;
    rgb = vec3(lift) + rgb * (1.0 - lift * 0.65);
  }

  if (uVignette > 0.001) {
    vec2 p = vUv * 2.0 - 1.0;
    float falloff = max(0.0, dot(p, p) - 0.35);
    rgb *= max(0.2, 1.0 - falloff * uVignette * 0.42);
  }

  rgb = clamp(rgb, 0.0, 1.0);
  vec3 finalRgb = mix(rawSample.rgb, rgb, clamp(uStrength, 0.0, 1.0));
  fragColor = vec4(finalRgb, rawSample.a);
}
`,xn=`#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uTexelSize;
uniform float uRadius;
in vec2 vUv;
out vec4 fragColor;

void main() {
  vec2 r = uTexelSize * uRadius;
  vec4 c  = texture(uTex, vUv) * 0.25;
  vec4 n  = texture(uTex, vUv + vec2( 0.0, -r.y)) * 0.125;
  vec4 s  = texture(uTex, vUv + vec2( 0.0,  r.y)) * 0.125;
  vec4 w  = texture(uTex, vUv + vec2(-r.x,  0.0)) * 0.125;
  vec4 e  = texture(uTex, vUv + vec2( r.x,  0.0)) * 0.125;
  vec4 nw = texture(uTex, vUv + vec2(-r.x, -r.y)) * 0.0625;
  vec4 ne = texture(uTex, vUv + vec2( r.x, -r.y)) * 0.0625;
  vec4 sw = texture(uTex, vUv + vec2(-r.x,  r.y)) * 0.0625;
  vec4 se = texture(uTex, vUv + vec2( r.x,  r.y)) * 0.0625;
  fragColor = c + n + s + w + e + nw + ne + sw + se;
}
`,bn=`#version 300 es
precision highp float;
uniform sampler2D uEnhanced;
uniform sampler2D uEnhancedLow;
uniform sampler2D uRefLow;
uniform float uMix;
in vec2 vUv;
out vec4 fragColor;

void main() {
  vec4 enh = texture(uEnhanced, vUv);
  vec3 enhLow = texture(uEnhancedLow, vUv).rgb;
  vec3 refLow = texture(uRefLow, vUv).rgb;
  vec3 highFreq = enh.rgb - enhLow;
  vec3 reconstructed = clamp(highFreq + refLow, 0.0, 1.0);
  fragColor = vec4(mix(enh.rgb, reconstructed, uMix), enh.a);
}
`;class _n{constructor(){ke(this,"canvas");ke(this,"gl");ke(this,"progDenoise");ke(this,"progDeconv");ke(this,"progEasu");ke(this,"progRcas");ke(this,"progWaveletBlur");ke(this,"progWaveletReconstruct");ke(this,"vao");ke(this,"uniformCache",new Map);this.canvas=document.createElement("canvas");const F=this.canvas.getContext("webgl2",{alpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!0,premultipliedAlpha:!1,powerPreference:"high-performance"});if(!F)throw new Error("WebGL2 unavailable");this.gl=F,this.progDenoise=this.createProgram(Ge,mn),this.progDeconv=this.createProgram(Ge,pn),this.progEasu=this.createProgram(Ge,gn),this.progRcas=this.createProgram(Ge,vn),this.progWaveletBlur=this.createProgram(Ge,xn),this.progWaveletReconstruct=this.createProgram(Ge,bn);const p=F.createVertexArray();if(!p)throw new Error("Failed to create VAO");this.vao=p}getUniform(F,p){let f=this.uniformCache.get(F);return f||(f=new Map,this.uniformCache.set(F,f)),f.has(p)||f.set(p,this.gl.getUniformLocation(F,p)),f.get(p)??null}compileShader(F,p){const f=this.gl,g=f.createShader(F);if(f.shaderSource(g,p),f.compileShader(g),!f.getShaderParameter(g,f.COMPILE_STATUS)){const s=f.getShaderInfoLog(g)||"Shader compile error";throw f.deleteShader(g),new Error(s)}return g}createProgram(F,p){const f=this.gl,g=this.compileShader(f.VERTEX_SHADER,F),s=this.compileShader(f.FRAGMENT_SHADER,p),l=f.createProgram();if(f.attachShader(l,g),f.attachShader(l,s),f.linkProgram(l),f.deleteShader(g),f.deleteShader(s),!f.getProgramParameter(l,f.LINK_STATUS)){const n=f.getProgramInfoLog(l)||"Program link failed";throw f.deleteProgram(l),new Error(n)}return l}createTexture(F,p,f){const g=this.gl,s=g.createTexture();return g.bindTexture(g.TEXTURE_2D,s),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR),f?(g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,1),g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,f),g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,0)):g.texImage2D(g.TEXTURE_2D,0,g.RGBA,F,p,0,g.RGBA,g.UNSIGNED_BYTE,null),s}createFBO(F){const p=this.gl,f=p.createFramebuffer();return p.bindFramebuffer(p.FRAMEBUFFER,f),p.framebufferTexture2D(p.FRAMEBUFFER,p.COLOR_ATTACHMENT0,p.TEXTURE_2D,F,0),f}runWaveletLowPass(F,p,f,g,s,l=5){const n=this.gl;n.useProgram(this.progWaveletBlur);const u=this.getUniform(this.progWaveletBlur,"uTex"),d=this.getUniform(this.progWaveletBlur,"uTexelSize"),a=this.getUniform(this.progWaveletBlur,"uRadius");n.uniform1i(u,0);const m=Math.max(p,f);let t=F,e=p,i=f,r=l;const o=m>1800&&r>=4?2:m>900&&r>=3?1:0;for(let L=0;L<o;L++){const U=Math.max(1,Math.ceil(e/2)),R=Math.max(1,Math.ceil(i/2)),S=this.createTexture(U,R),M=this.createFBO(S);g.push(S),s.push(M),n.bindFramebuffer(n.FRAMEBUFFER,M),n.viewport(0,0,U,R),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,t),n.uniform2f(d,1/e,1/i),n.uniform1f(a,1),n.drawArrays(n.TRIANGLES,0,3),t=S,e=U,i=R,r--}const c=this.createTexture(e,i),x=this.createTexture(e,i),b=this.createFBO(c),w=this.createFBO(x);g.push(c,x),s.push(b,w),n.viewport(0,0,e,i),n.uniform2f(d,1/e,1/i);let T=c;for(let L=0;L<r;L++){const U=L%2===0,R=U?b:w;T=U?c:x,n.bindFramebuffer(n.FRAMEBUFFER,R),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,t),n.uniform1f(a,1<<L),n.drawArrays(n.TRIANGLES,0,3),t=T}return T}waveletColorFix(F,p,f=1){const g=this.gl,s=F.width,l=F.height,n=[],u=[];try{const d=this.createTexture(s,l,F),a=this.createTexture(p.width,p.height,p);n.push(d,a),g.bindVertexArray(this.vao);const m=this.runWaveletLowPass(d,s,l,n,u,5),t=this.runWaveletLowPass(a,s,l,n,u,5);(this.canvas.width!==s||this.canvas.height!==l)&&(this.canvas.width=s,this.canvas.height=l),g.bindFramebuffer(g.FRAMEBUFFER,null),g.viewport(0,0,s,l),g.useProgram(this.progWaveletReconstruct),g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,d),g.uniform1i(this.getUniform(this.progWaveletReconstruct,"uEnhanced"),0),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,m),g.uniform1i(this.getUniform(this.progWaveletReconstruct,"uEnhancedLow"),1),g.activeTexture(g.TEXTURE2),g.bindTexture(g.TEXTURE_2D,t),g.uniform1i(this.getUniform(this.progWaveletReconstruct,"uRefLow"),2),g.uniform1f(this.getUniform(this.progWaveletReconstruct,"uMix"),f),g.drawArrays(g.TRIANGLES,0,3);const e=document.createElement("canvas");return e.width=s,e.height=l,e.getContext("2d").drawImage(this.canvas,0,0),e}finally{for(const d of u)g.deleteFramebuffer(d);for(const d of n)g.deleteTexture(d)}}process(F,p){const f=this.gl,g=f.getParameter(f.MAX_TEXTURE_SIZE),s=Math.min(4096,g),l=F.width,n=F.height,u=Math.min(s,Math.round(l*p.scale)),d=Math.min(s,Math.round(n*p.scale)),a=[],m=[];try{const t=this.createTexture(l,n,F);a.push(t),f.bindVertexArray(this.vao);let e=t,i=l,r=n;if(p.denoise>.005){const R=this.createTexture(i,r),S=this.createFBO(R);a.push(R),m.push(S),f.bindFramebuffer(f.FRAMEBUFFER,S),f.viewport(0,0,i,r),f.useProgram(this.progDenoise),f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,e),f.uniform1i(this.getUniform(this.progDenoise,"uTex"),0),f.uniform2f(this.getUniform(this.progDenoise,"uTexelSize"),1/i,1/r),f.uniform1f(this.getUniform(this.progDenoise,"uDenoise"),p.denoise),f.drawArrays(f.TRIANGLES,0,3),e=R}if(p.unblur>.15){const R=e;let S=e;f.useProgram(this.progDeconv),f.viewport(0,0,i,r),f.uniform1i(this.getUniform(this.progDeconv,"uObserved"),0),f.uniform1i(this.getUniform(this.progDeconv,"uEstimate"),1),f.uniform2f(this.getUniform(this.progDeconv,"uTexelSize"),1/i,1/r),f.uniform1f(this.getUniform(this.progDeconv,"uAmount"),p.unblur);for(let M=0;M<2;M++){const W=this.createTexture(i,r),k=this.createFBO(W);a.push(W),m.push(k),f.bindFramebuffer(f.FRAMEBUFFER,k),f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,R),f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,S),f.drawArrays(f.TRIANGLES,0,3),S=W}e=S}const o=p.scale===4?2:p.scale===2?1:0;for(let R=0;R<o;R++){const S=R===o-1?u:Math.min(s,i*2),M=R===o-1?d:Math.min(s,r*2),W=this.createTexture(S,M),k=this.createFBO(W);a.push(W),m.push(k),f.bindFramebuffer(f.FRAMEBUFFER,k),f.viewport(0,0,S,M),f.useProgram(this.progEasu),f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,e),f.uniform1i(this.getUniform(this.progEasu,"uTex"),0),f.uniform2f(this.getUniform(this.progEasu,"uInputSize"),i,r),f.drawArrays(f.TRIANGLES,0,3),e=W,i=S,r=M}const c=!!p.preserveBrightness;let x=null,b=null;c?(x=this.createTexture(i,r),b=this.createFBO(x),a.push(x),m.push(b),f.bindFramebuffer(f.FRAMEBUFFER,b)):((this.canvas.width!==i||this.canvas.height!==r)&&(this.canvas.width=i,this.canvas.height=r),f.bindFramebuffer(f.FRAMEBUFFER,null)),f.viewport(0,0,i,r),f.useProgram(this.progRcas),f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,e);const w=p.tone,T=R=>this.getUniform(this.progRcas,R);if(f.uniform1i(T("uTex"),0),f.uniform2f(T("uTexelSize"),1/i,1/r),f.uniform1f(T("uUnblur"),p.unblur),f.uniform1f(T("uClarity"),p.clarity),f.uniform1f(T("uExposure"),w.exposure/100),f.uniform1f(T("uContrast"),w.contrast/100),f.uniform1f(T("uHighlights"),w.highlights/100),f.uniform1f(T("uShadows"),w.shadows/100),f.uniform1f(T("uWhites"),w.whites/100),f.uniform1f(T("uBlacks"),w.blacks/100),f.uniform1f(T("uVibrance"),w.vibrance/100),f.uniform1f(T("uSaturation"),w.saturation/100),f.uniform1f(T("uTemperature"),w.temperature/100),f.uniform1f(T("uTint"),w.tint/100),f.uniform1f(T("uVignette"),w.vignette/100),f.uniform1f(T("uFade"),w.fade/100),f.uniform1f(T("uMonochrome"),w.monochrome?1:0),f.uniform1f(T("uStrength"),p.strength),f.drawArrays(f.TRIANGLES,0,3),c&&x){let R=t;p.colorReference&&p.colorReference!==F&&(R=this.createTexture(p.colorReference.width,p.colorReference.height,p.colorReference),a.push(R));const S=this.runWaveletLowPass(x,i,r,a,m,5),M=this.runWaveletLowPass(R,i,r,a,m,5);(this.canvas.width!==i||this.canvas.height!==r)&&(this.canvas.width=i,this.canvas.height=r),f.bindFramebuffer(f.FRAMEBUFFER,null),f.viewport(0,0,i,r),f.useProgram(this.progWaveletReconstruct),f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,x),f.uniform1i(this.getUniform(this.progWaveletReconstruct,"uEnhanced"),0),f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,S),f.uniform1i(this.getUniform(this.progWaveletReconstruct,"uEnhancedLow"),1),f.activeTexture(f.TEXTURE2),f.bindTexture(f.TEXTURE_2D,M),f.uniform1i(this.getUniform(this.progWaveletReconstruct,"uRefLow"),2),f.uniform1f(this.getUniform(this.progWaveletReconstruct,"uMix"),1),f.drawArrays(f.TRIANGLES,0,3)}const L=document.createElement("canvas");return L.width=i,L.height=r,L.getContext("2d").drawImage(this.canvas,0,0),L}finally{for(const t of m)f.deleteFramebuffer(t);for(const t of a)f.deleteTexture(t)}}}let Ye=null,Ft=!1;function Ot(){if(Ft)return!1;if(Ye)return!0;try{return Ye=new _n,!0}catch{return Ft=!0,!1}}function ct(C,F){const p=performance.now();if(Ot()&&Ye){const n=Ye.process(C,F);return{canvas:n,width:n.width,height:n.height,durationMs:Math.max(1,Math.round(performance.now()-p)),backend:"webgl2"}}const f=Math.min(4096,Math.round(C.width*F.scale)),g=Math.min(4096,Math.round(C.height*F.scale)),s=document.createElement("canvas");s.width=f,s.height=g;const l=s.getContext("2d");return l.imageSmoothingEnabled=!0,l.imageSmoothingQuality="high",l.drawImage(C,0,0,f,g),{canvas:s,width:f,height:g,durationMs:Math.max(1,Math.round(performance.now()-p)),backend:"cpu-fast"}}function jt(C,F,p=1){return Ot()&&Ye?Ye.waveletColorFix(C,F,p):C}let Ve=null,Wt=1;function _t(){return Ve||(Ve=new Worker(new URL("/ImageUP/assets/aiWorker-BOIThrzA.js",import.meta.url),{type:"module"})),Ve}function wn(){try{_t().postMessage({type:"prewarm"})}catch{}}async function yn(C,F){Qe(F);const p=640,f=C.width,g=C.height,s=p/Math.max(f,g,1),l=Math.max(1,Math.min(p,Math.round(f*s))),n=Math.max(1,Math.min(p,Math.round(g*s))),u=document.createElement("canvas");u.width=p,u.height=p;const d=u.getContext("2d",{willReadFrequently:!0});d.fillStyle="#000",d.fillRect(0,0,p,p),d.drawImage(C,0,0,l,n);const a=d.getImageData(0,0,p,p).data,m=_t(),t=Wt++;return new Promise((e,i)=>{const r=()=>{m.removeEventListener("message",x),m.removeEventListener("error",c),F==null||F.removeEventListener("abort",o)},o=()=>{r(),m.postMessage({type:"cancel",jobId:t}),i(new DOMException("Face detection cancelled","AbortError"))},c=()=>{r(),e([])},x=b=>{const w=b.data;w.jobId===t&&w.type!=="status"&&(r(),w.type==="faces"?e(w.faces):w.type==="error"&&w.aborted?i(new DOMException("Face detection cancelled","AbortError")):e([]))};m.addEventListener("message",x),m.addEventListener("error",c),F==null||F.addEventListener("abort",o,{once:!0}),m.postMessage({type:"detectFaces",jobId:t,detectRgba:a,detectScale:s,srcW:f,srcH:g},[a.buffer])})}function En(){Ve&&(Ve.terminate(),Ve=null)}function Qe(C){if(C!=null&&C.aborted)throw new DOMException("Enhancement cancelled","AbortError")}function Gt(C,F,p){const f=document.createElement("canvas");f.width=F,f.height=p;const g=f.getContext("2d");return g.imageSmoothingEnabled=!0,g.imageSmoothingQuality="high",g.drawImage(C,0,0,F,p),f}function Tn(C,F){const f=Math.max(C.width,C.height,1),g=f>2048?2048/f:1,s=Math.max(1,Math.round(C.width*g)),l=Math.max(1,Math.round(C.height*g));let n;if(g<.999)n=Gt(C,s,l).getContext("2d",{willReadFrequently:!0}).getImageData(0,0,s,l).data;else{const a=document.createElement("canvas");a.width=s,a.height=l;const m=a.getContext("2d",{willReadFrequently:!0});m.drawImage(C,0,0),n=m.getImageData(0,0,s,l).data}let u,d;if(F){d=640/Math.max(s,l,1);const m=Math.max(1,Math.min(640,Math.round(s*d))),t=Math.max(1,Math.min(640,Math.round(l*d))),e=document.createElement("canvas");e.width=640,e.height=640;const i=e.getContext("2d",{willReadFrequently:!0});i.fillStyle="#000",i.fillRect(0,0,640,640),i.drawImage(C,0,0,m,t),u=i.getImageData(0,0,640,640).data}return{srcRgba:n,srcW:s,srcH:l,origMaxEdge:f,detectRgba:u,detectScale:d}}function kn(C,F,p){Qe(F);const f=_t(),g=Wt++;return new Promise((s,l)=>{const n=()=>{f.removeEventListener("message",a),f.removeEventListener("error",d),F==null||F.removeEventListener("abort",u)},u=()=>{n(),f.postMessage({type:"cancel",jobId:g}),l(new DOMException("Enhancement cancelled","AbortError"))},d=t=>{n(),En(),l(new Error(t.message||"AI worker crashed unexpectedly."))},a=t=>{const e=t.data;if(e.jobId===g){if(e.type==="status"){p==null||p(e.message);return}if(n(),e.type==="error"){e.aborted?l(new DOMException("Enhancement cancelled","AbortError")):l(new Error(e.message));return}e.type==="result"&&s({rgba:e.rgba,width:e.width,height:e.height,facesRestored:e.facesRestored,backend:e.backend,durationMs:e.durationMs})}};f.addEventListener("message",a),f.addEventListener("error",d),F==null||F.addEventListener("abort",u,{once:!0});const m=[C.srcRgba.buffer];C.detectRgba&&m.push(C.detectRgba.buffer),f.postMessage({type:"enhance",jobId:g,...C},m)})}async function Rn(C,F){const p=performance.now(),{upscale:f,fidelity:g=.75,faceRestore:s=!0,preserveBrightness:l=!0,signal:n,onStatus:u}=F;Qe(n);const d=Tn(C,s),a=await kn({...d,upscale:f,fidelity:g,faceRestore:s},n,u);Qe(n);const m=document.createElement("canvas");m.width=a.width,m.height=a.height,m.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(a.rgba.buffer,a.rgba.byteOffset,a.rgba.byteLength),a.width,a.height),0,0);const e=3072,i=Math.max(C.width,C.height,1),o=Math.min(e,i*f)/i,c=Math.max(1,Math.round(C.width*o)),x=Math.max(1,Math.round(C.height*o));let b=c===a.width&&x===a.height?m:Gt(m,c,x);l&&(Qe(n),u==null||u("Locking original brightness & skin tone…"),b=jt(b,C,.92));const w=Math.max(1,Math.round(performance.now()-p));return{canvas:b,width:b.width,height:b.height,facesRestored:a.facesRestored,backend:a.backend,durationMs:w}}function De(C,F,p){return Math.max(F,Math.min(p,C))}function $t(C){const{data:F,width:p,height:f}=C,g=p*f,s=Math.max(1,Math.floor(g/8e4)),l=new Uint32Array(256);let n=0,u=0,d=0,a=0,m=0,t=0,e=0,i=0,r=0;for(let V=0;V<g;V+=s){const I=V*4;if(F[I+3]<20)continue;const te=F[I],J=F[I+1],Y=F[I+2],oe=Math.round(.2126*te+.7152*J+.0722*Y);l[oe]++,u+=oe,n++,oe<52&&i++,oe>210&&r++,oe>25&&oe<235&&(d+=te,a+=J,m+=Y,t++);const ve=Math.max(te,J,Y),se=Math.min(te,J,Y),he=ve>0?(ve-se)/ve:0;e+=he}if(n===0)return{settings:{...Ie},insights:["Image has no visible pixels"],metrics:{meanLuma:128,dynamicRange:255,avgSaturation:0,tempBias:0,noiseLevel:0}};let o=0,c=0;const x=Math.max(2,Math.floor(f/90)),b=Math.max(2,Math.floor(p/90)),w=(V,I)=>{const B=(I*p+V)*4;return .2126*F[B]+.7152*F[B+1]+.0722*F[B+2]};for(let V=2;V<f-2;V+=x)for(let I=2;I<p-2;I+=b){const B=w(I,V),te=w(I-1,V),J=w(I+1,V),Y=w(I,V-1),oe=w(I,V+1),ve=w(I-1,V-1),se=w(I+1,V-1),he=w(I-1,V+1),we=w(I+1,V+1),ye=Math.abs(se+2*J+we-(ve+2*te+he))*.25,Re=Math.abs(he+2*oe+we-(ve+2*Y+se))*.25;if(ye+Re>28)continue;const Ce=Math.abs(4*B-2*(te+J+Y+oe)+(ve+se+he+we));o+=Ce,c++}const T=c>15?o/c*.208:0,L=De((T-.8)/8.5,0,1),U=V=>{const I=n*V;let B=0;for(let te=0;te<256;te++)if(B+=l[te],B>=I)return te;return 255},R=U(.01),S=U(.99),M=u/n,W=S-R,k=e/n,A=i/n,v=r/n,z={...Ie},ee=[],ae=126-M;if(Math.abs(ae)>10&&(z.exposure=Math.round(De(ae*.42,-32,42)),z.exposure>5?ee.push(`Brightened underexposed exposure (+${z.exposure})`):z.exposure<-5&&ee.push(`Tamed bright exposure (${z.exposure})`)),R>16&&(z.blacks=Math.round(De(-(R-8)*.75,-38,0))),S<238&&(z.whites=Math.round(De((244-S)*.65,0,38))),W<190){const V=De((210-W)*.25,10,32);z.contrast=Math.round(V),ee.push(`Expanded flat dynamic range (+${z.contrast} contrast)`)}else z.contrast=10;A>.24?(z.shadows=Math.round(De((A-.14)*115,12,48)),ee.push(`Recovered dark shadow detail (+${z.shadows})`)):A>.12&&(z.shadows=12),v>.16?(z.highlights=Math.round(De(-(v-.08)*110,-45,-10)),ee.push(`Protected bright highlights (${z.highlights})`)):z.highlights=-10;let X=0;if(t>50){const V=d/t,I=a/t,B=m/t,te=(V+I+B)/3;X=(V-B)/Math.max(1,te);const J=(I-(V+B)*.5)/Math.max(1,te),Y=Math.round(De(-X*65,-24,24)),oe=Math.round(De(-J*45,-14,14));Math.abs(Y)>=4&&(z.temperature=Y,ee.push(Y>0?`Warmed cool color cast (+${Y})`:`Neutralized warm color cast (${Y})`)),Math.abs(oe)>=4&&(z.tint=oe)}return k<.42?(z.vibrance=Math.round(De((.46-k)*78,12,34)),ee.push(`Enhanced natural color vibrance (+${z.vibrance})`)):k>.65?z.vibrance=4:z.vibrance=12,z.clarity=W<175?24:16,z.sharpen=20,A>.35&&M<85&&(z.denoise=18,ee.push("Applied light low-light noise smoothing")),ee.length===0&&ee.push("Balanced tonal curve, clarity & subtle vibrance"),{settings:z,insights:ee,metrics:{meanLuma:Math.round(M),dynamicRange:Math.round(W),avgSaturation:Math.round(k*100),tempBias:Math.round(X*100),noiseLevel:Number(L.toFixed(2))}}}function Ut(C){switch(C){case"image/png":return"png";case"image/webp":return"webp";default:return"jpg"}}var dt={exports:{}},Sn=dt.exports,Dt;function Cn(){return Dt||(Dt=1,(function(C,F){(function(p,f){C.exports=f()})(Sn,()=>(()=>{var p={311(l,n){n.default=class{get resolution(){return this.processResolution}constructor(u,d,a,m,t,e,i){this.gl=u,this.canvas=m,this.processResolution=d,this.canvasResolution=a,this.activeTileResolution=d,this.scale=t,this.textures={},this.framebuffers={},this.debug=e,this.outputResolution=i??{width:a.width*t,height:a.height*t},m.width=this.outputResolution.width,m.height=this.outputResolution.height}texture(u,d){if(!this.textures[u]){const a=this.gl,m=(d=d||{}).width||this.processResolution.width,t=d.height||this.processResolution.height,e=d.format!==void 0?d.format:a.RGBA32F,i=d.filter!==void 0?d.filter:a.NEAREST,r=a.createTexture();if(!r)throw new Error(`Failed to create texture: ${u}`);if(a.bindTexture(a.TEXTURE_2D,r),e===a.RGBA32F)a.texImage2D(a.TEXTURE_2D,0,a.RGBA32F,m,t,0,a.RGBA,a.FLOAT,null);else if(e===a.R32F)a.texImage2D(a.TEXTURE_2D,0,a.R32F,m,t,0,a.RED,a.FLOAT,null);else{if(e!==a.RGBA)throw new Error(`Unsupported texture format: ${e}`);a.texImage2D(a.TEXTURE_2D,0,a.RGBA,m,t,0,a.RGBA,a.UNSIGNED_BYTE,null)}a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,i),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,i),this.textures[u]=r}return this.textures[u]}createTextureFromImage(u,d){const a=this.gl;let m=this.textures[u];if(!m){if(m=a.createTexture(),!m)throw new Error(`Failed to create texture from image: ${u}`);this.textures[u]=m}return a.bindTexture(a.TEXTURE_2D,m),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,a.RGBA,a.UNSIGNED_BYTE,d),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),m}createTextureFromSource(u,d,a,m){const t=this.gl;let e=this.textures[u];if(!e){if(e=t.createTexture(),!e)throw new Error(`Failed to create texture from source: ${u}`);this.textures[u]=e}return t.bindTexture(t.TEXTURE_2D,e),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,d),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.NEAREST),e}framebuffer(u,d){if(!this.framebuffers[u]){const a=this.gl,m=a.createFramebuffer();if(!m)throw new Error(`Failed to create framebuffer: ${u}`);a.bindFramebuffer(a.FRAMEBUFFER,m);for(let e=0;e<d.length;e++){const i=this.textures[d[e]];if(!i)throw new Error(`Texture not found: ${d[e]}`);a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0+e,a.TEXTURE_2D,i,0)}const t=a.checkFramebufferStatus(a.FRAMEBUFFER);if(t!==a.FRAMEBUFFER_COMPLETE)throw new Error(`Framebuffer incomplete: ${u}, status: ${t}`);this.framebuffers[u]=m}return this.framebuffers[u]}cleanup(){const u=this.gl;for(const d in this.textures)u.deleteTexture(this.textures[d]);this.textures={};for(const d in this.framebuffers)u.deleteFramebuffer(this.framebuffers[d]);this.framebuffers={}}async readTexture(u){const d=this.gl,a=this.textures[u];if(!a)throw new Error(`Texture not found: ${u}`);const m=d.createFramebuffer();d.bindFramebuffer(d.FRAMEBUFFER,m),d.framebufferTexture2D(d.FRAMEBUFFER,d.COLOR_ATTACHMENT0,d.TEXTURE_2D,a,0);let t=this.processResolution.width,e=this.processResolution.height;(u.includes("pixel_shuffle")||u.includes("output"))&&(t=2*this.processResolution.width,e=2*this.processResolution.height);const i=new Float32Array(t*e*4);return d.readPixels(0,0,t,e,d.RGBA,d.FLOAT,i),d.deleteFramebuffer(m),i}}},51(l,n,u){const d=u(12);class a extends d.default{constructor(t,e,i){super(t,e,i),this.label="Concat2"}vertexShader(){return`#version 300 es
        in vec2 a_position;
        in vec2 a_texCoord;
        out vec2 v_texCoord;

        void main() {
            gl_Position = vec4(a_position, 0.0, 1.0);
            // No Y-flip to match DisplayLayer3C expectations
            v_texCoord = a_texCoord;
        }`}fragmentShader(){return`#version 300 es
        precision highp float;

        in vec2 v_texCoord;
        out vec4 outColor;

        uniform sampler2D u_input0;
        uniform sampler2D u_input1;
        uniform vec2 u_inputSize;
        uniform vec4 u_bias;

        void main() {
            // Input textures were written with Y-flip, so flip when reading
            vec2 flippedCoord = vec2(v_texCoord.x, 1.0 - v_texCoord.y);
            ivec2 pixelCoord = ivec2(flippedCoord * u_inputSize);

            // Simple element-wise addition
            vec4 val0 = texelFetch(u_input0, pixelCoord, 0);
            vec4 val1 = texelFetch(u_input1, pixelCoord, 0);

            outColor = val0 + val1 + u_bias;
        }`}setupUniforms(){const t=this.gl,e=t.getUniformLocation(this.program,"u_inputSize");t.uniform2f(e,this.resolution.width,this.resolution.height);const i=t.getUniformLocation(this.program,"u_bias");t.uniform4fv(i,new Float32Array(this.weights.bias)),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.inputTextures[0]);const r=t.getUniformLocation(this.program,"u_input0");t.uniform1i(r,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.inputTextures[1]);const o=t.getUniformLocation(this.program,"u_input1");t.uniform1i(o,1),t.viewport(0,0,this.resolution.width,this.resolution.height)}}n.default=a},225(l,n,u){const d=u(12);class a extends d.default{constructor(t,e,i){super(t,e,i),this.label="Concat4"}vertexShader(){return`#version 300 es
        in vec2 a_position;
        in vec2 a_texCoord;
        out vec2 v_texCoord;

        void main() {
            gl_Position = vec4(a_position, 0.0, 1.0);
            // No Y-flip to match DisplayLayer3C expectations
            v_texCoord = a_texCoord;
        }`}fragmentShader(){return`#version 300 es
        precision highp float;

        in vec2 v_texCoord;
        out vec4 outColor;

        uniform sampler2D u_input0;
        uniform sampler2D u_input1;
        uniform sampler2D u_input2;
        uniform sampler2D u_input3;
        uniform vec2 u_inputSize;
        uniform vec4 u_bias;

        void main() {
            // Input textures were written with Y-flip, so flip when reading
            vec2 flippedCoord = vec2(v_texCoord.x, 1.0 - v_texCoord.y);
            ivec2 pixelCoord = ivec2(flippedCoord * u_inputSize);

            // Simple element-wise addition of all four inputs
            vec4 val0 = texelFetch(u_input0, pixelCoord, 0);
            vec4 val1 = texelFetch(u_input1, pixelCoord, 0);
            vec4 val2 = texelFetch(u_input2, pixelCoord, 0);
            vec4 val3 = texelFetch(u_input3, pixelCoord, 0);

            outColor = val0 + val1 + val2 + val3 + u_bias;
        }`}setupUniforms(){const t=this.gl,e=t.getUniformLocation(this.program,"u_inputSize");t.uniform2f(e,this.resolution.width,this.resolution.height);const i=t.getUniformLocation(this.program,"u_bias");t.uniform4fv(i,new Float32Array(this.weights.bias));for(let r=0;r<4;r++){t.activeTexture(t.TEXTURE0+r),t.bindTexture(t.TEXTURE_2D,this.inputTextures[r]);const o=t.getUniformLocation(this.program,`u_input${r}`);t.uniform1i(o,r)}t.viewport(0,0,this.resolution.width,this.resolution.height)}}n.default=a},232(l,n,u){const d=u(12);class a extends d.default{constructor(t,e,i,r){super(t,e,i),this.label="Conv2D112x4",this.first=r}fragmentShader(){const t=[];for(let e=0;e<7;e++){const i=e;this.first?t.push(`
                vec4 pixel_val${e} = texelFetch(u_input${i}, pixelCoord, 0);
                result += u_kernels[${4*e}] * max(pixel_val${e}, vec4(0.0));
                result += u_kernels[${4*e+2}] * max(-pixel_val${e}, vec4(0.0));`):t.push(`
                vec4 pixel_val${e} = texelFetch(u_input${i}, pixelCoord, 0);
                result += u_kernels[${4*e+1}] * max(pixel_val${e}, vec4(0.0));
                result += u_kernels[${4*e+3}] * max(-pixel_val${e}, vec4(0.0));`)}return`#version 300 es
        precision highp float;

        in vec2 v_texCoord;
        out vec4 outColor;

        uniform sampler2D u_input0;
        uniform sampler2D u_input1;
        uniform sampler2D u_input2;
        uniform sampler2D u_input3;
        uniform sampler2D u_input4;
        uniform sampler2D u_input5;
        uniform sampler2D u_input6;
        uniform vec2 u_inputSize;
        uniform mat4 u_kernels[28];

        void main() {
            vec4 result = vec4(0.0);
            ivec2 pixelCoord = ivec2(v_texCoord * u_inputSize);

            // Process all 7 inputs with CReLU
            ${t.join(`
            `)}

            outColor = result;
        }`}setupUniforms(){const t=this.gl,e=t.getUniformLocation(this.program,"u_inputSize");t.uniform2f(e,this.resolution.width,this.resolution.height);for(let i=0;i<28;i++){const r=t.getUniformLocation(this.program,`u_kernels[${i}]`),o=this.weights.weights.slice(16*i,16*(i+1));t.uniformMatrix4fv(r,!1,new Float32Array(o))}for(let i=0;i<7;i++){t.activeTexture(t.TEXTURE0+i),t.bindTexture(t.TEXTURE_2D,this.inputTextures[i]);const r=t.getUniformLocation(this.program,`u_input${i}`);t.uniform1i(r,i)}t.viewport(0,0,this.resolution.width,this.resolution.height)}}n.default=a},261(l,n,u){const d=u(12);class a extends d.default{constructor(t,e,i){super(t,e,i),this.label="Conv2D16x4"}fragmentShader(){return`#version 300 es
        precision highp float;

        in vec2 v_texCoord;
        out vec4 outColor;

        uniform sampler2D u_input0;
        uniform sampler2D u_input1;
        uniform vec2 u_inputSize;
        uniform mat4 u_kernels[36];
        uniform vec4 u_bias;

        void main() {
            // 3×3 convolution offsets
            vec2 offsets[9] = vec2[9](
                vec2(-1.0, -1.0), vec2(-1.0, 0.0), vec2(-1.0, 1.0),
                vec2(0.0, -1.0),  vec2(0.0, 0.0),  vec2(0.0, 1.0),
                vec2(1.0, -1.0),  vec2(1.0, 0.0),  vec2(1.0, 1.0)
            );

            vec4 result = vec4(0.0);
            ivec2 pixelCoord = ivec2(v_texCoord * u_inputSize);

            // Process both inputs with CReLU
            for (int i = 0; i < 9; i++) {
                ivec2 sampleCoord = pixelCoord + ivec2(offsets[i]);

                vec4 pix0 = texelFetch(u_input0, sampleCoord, 0);
                vec4 pix1 = texelFetch(u_input1, sampleCoord, 0);

                // CReLU: positive parts
                result += u_kernels[i] * max(pix0, vec4(0.0));
                result += u_kernels[i + 9] * max(pix1, vec4(0.0));

                // CReLU: negative parts
                result += u_kernels[i + 18] * max(-pix0, vec4(0.0));
                result += u_kernels[i + 27] * max(-pix1, vec4(0.0));
            }

            result += u_bias;
            outColor = result;
        }`}setupUniforms(){const t=this.gl,e=t.getUniformLocation(this.program,"u_inputSize");t.uniform2f(e,this.resolution.width,this.resolution.height);const i=t.getUniformLocation(this.program,"u_bias");t.uniform4fv(i,new Float32Array(this.weights.bias));for(let c=0;c<36;c++){const x=t.getUniformLocation(this.program,`u_kernels[${c}]`),b=this.weights.weights.slice(16*c,16*(c+1));t.uniformMatrix4fv(x,!1,new Float32Array(b))}t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.inputTextures[0]);const r=t.getUniformLocation(this.program,"u_input0");t.uniform1i(r,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.inputTextures[1]);const o=t.getUniformLocation(this.program,"u_input1");t.uniform1i(o,1),t.viewport(0,0,this.resolution.width,this.resolution.height)}}n.default=a},768(l,n,u){const d=u(12);class a extends d.default{constructor(t,e,i,r){super(t,e,i),this.label="Conv2D224x4",this.index=r}fragmentShader(){const t=[];for(let e=0;e<7;e++){const i=e,r=8*e+this.index,o=8*e+this.index+4;t.push(`
            vec4 pixel_val${e} = texelFetch(u_input${i}, pixelCoord, 0);
            result += u_kernels[${r}] * max(pixel_val${e}, vec4(0.0));
            result += u_kernels[${o}] * max(-pixel_val${e}, vec4(0.0));`)}return`#version 300 es
        precision highp float;

        in vec2 v_texCoord;
        out vec4 outColor;

        uniform sampler2D u_input0;
        uniform sampler2D u_input1;
        uniform sampler2D u_input2;
        uniform sampler2D u_input3;
        uniform sampler2D u_input4;
        uniform sampler2D u_input5;
        uniform sampler2D u_input6;
        uniform vec2 u_inputSize;
        uniform mat4 u_kernels[56];

        void main() {
            vec4 result = vec4(0.0);
            ivec2 pixelCoord = ivec2(v_texCoord * u_inputSize);

            // Process all 7 inputs with CReLU (partial based on index)
            ${t.join(`
            `)}

            outColor = result;
        }`}setupUniforms(){const t=this.gl,e=t.getUniformLocation(this.program,"u_inputSize");t.uniform2f(e,this.resolution.width,this.resolution.height);for(let i=0;i<56;i++){const r=t.getUniformLocation(this.program,`u_kernels[${i}]`),o=this.weights.weights.slice(16*i,16*(i+1));t.uniformMatrix4fv(r,!1,new Float32Array(o))}for(let i=0;i<7;i++){t.activeTexture(t.TEXTURE0+i),t.bindTexture(t.TEXTURE_2D,this.inputTextures[i]);const r=t.getUniformLocation(this.program,`u_input${i}`);t.uniform1i(r,i)}t.viewport(0,0,this.resolution.width,this.resolution.height)}}n.default=a},27(l,n,u){const d=u(12);class a extends d.default{constructor(t,e,i){super(t,e,i),this.label="Conv2D32x4"}fragmentShader(){return`#version 300 es
        precision highp float;

        in vec2 v_texCoord;
        out vec4 outColor;

        uniform sampler2D u_input0;
        uniform sampler2D u_input1;
        uniform sampler2D u_input2;
        uniform sampler2D u_input3;
        uniform vec2 u_inputSize;
        uniform mat4 u_kernels[72];
        uniform vec4 u_bias;

        void main() {
            // 3×3 convolution offsets
            vec2 offsets[9] = vec2[9](
                vec2(-1.0, -1.0), vec2(-1.0, 0.0), vec2(-1.0, 1.0),
                vec2(0.0, -1.0),  vec2(0.0, 0.0),  vec2(0.0, 1.0),
                vec2(1.0, -1.0),  vec2(1.0, 0.0),  vec2(1.0, 1.0)
            );

            vec4 result = vec4(0.0);
            ivec2 pixelCoord = ivec2(v_texCoord * u_inputSize);

            // Process all four inputs with CReLU
            for (int i = 0; i < 9; i++) {
                ivec2 sampleCoord = pixelCoord + ivec2(offsets[i]);

                vec4 pix0 = texelFetch(u_input0, sampleCoord, 0);
                vec4 pix1 = texelFetch(u_input1, sampleCoord, 0);
                vec4 pix2 = texelFetch(u_input2, sampleCoord, 0);
                vec4 pix3 = texelFetch(u_input3, sampleCoord, 0);

                // CReLU: positive parts
                result += u_kernels[i] * max(pix0, vec4(0.0));
                result += u_kernels[i + 9] * max(pix1, vec4(0.0));
                result += u_kernels[i + 18] * max(pix2, vec4(0.0));
                result += u_kernels[i + 27] * max(pix3, vec4(0.0));

                // CReLU: negative parts
                result += u_kernels[i + 36] * max(-pix0, vec4(0.0));
                result += u_kernels[i + 45] * max(-pix1, vec4(0.0));
                result += u_kernels[i + 54] * max(-pix2, vec4(0.0));
                result += u_kernels[i + 63] * max(-pix3, vec4(0.0));
            }

            result += u_bias;
            outColor = result;
        }`}setupUniforms(){const t=this.gl,e=t.getUniformLocation(this.program,"u_inputSize");t.uniform2f(e,this.resolution.width,this.resolution.height);const i=t.getUniformLocation(this.program,"u_bias");t.uniform4fv(i,new Float32Array(this.weights.bias));for(let r=0;r<72;r++){const o=t.getUniformLocation(this.program,`u_kernels[${r}]`),c=this.weights.weights.slice(16*r,16*(r+1));t.uniformMatrix4fv(o,!1,new Float32Array(c))}for(let r=0;r<4;r++){t.activeTexture(t.TEXTURE0+r),t.bindTexture(t.TEXTURE_2D,this.inputTextures[r]);const o=t.getUniformLocation(this.program,`u_input${r}`);t.uniform1i(o,r)}t.viewport(0,0,this.resolution.width,this.resolution.height)}}n.default=a},805(l,n,u){const d=u(12);class a extends d.default{constructor(t,e,i){super(t,e,i),this.label="Conv2D3x4"}fragmentShader(){return`#version 300 es
        precision highp float;

        in vec2 v_texCoord;
        out vec4 outColor;

        uniform sampler2D u_input;
        uniform vec2 u_inputSize;
        uniform mat4 u_kernels[9];
        uniform vec4 u_bias;

        void main() {
            // 3×3 convolution offsets
            vec2 offsets[9] = vec2[9](
                vec2(-1.0, -1.0), vec2(-1.0, 0.0), vec2(-1.0, 1.0),
                vec2(0.0, -1.0),  vec2(0.0, 0.0),  vec2(0.0, 1.0),
                vec2(1.0, -1.0),  vec2(1.0, 0.0),  vec2(1.0, 1.0)
            );

            vec4 result = vec4(0.0);
            ivec2 pixelCoord = ivec2(v_texCoord * u_inputSize);

            for (int i = 0; i < 9; i++) {
                ivec2 sampleCoord = pixelCoord + ivec2(offsets[i]);
                vec4 texel = texelFetch(u_input, sampleCoord, 0);
                result += u_kernels[i] * texel;
            }

            result += u_bias;
            outColor = result;
        }`}setupUniforms(){const t=this.gl,e=t.getUniformLocation(this.program,"u_inputSize");t.uniform2f(e,this.resolution.width,this.resolution.height);const i=t.getUniformLocation(this.program,"u_bias");t.uniform4fv(i,new Float32Array(this.weights.bias));for(let o=0;o<9;o++){const c=t.getUniformLocation(this.program,`u_kernels[${o}]`),x=this.weights.weights.slice(16*o,16*(o+1));t.uniformMatrix4fv(c,!1,new Float32Array(x))}t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.inputTextures[0]);const r=t.getUniformLocation(this.program,"u_input");t.uniform1i(r,0),t.viewport(0,0,this.resolution.width,this.resolution.height)}}n.default=a},300(l,n,u){const d=u(12);class a extends d.default{constructor(t,e){super(t,e),this.label="DisplayLayer3C"}fragmentShader(){return`#version 300 es
        precision highp float;

        in vec2 v_texCoord;
        out vec4 outColor;

        uniform sampler2D u_channel0;  // Upscaled R channel (256×256, 4 values per pixel)
        uniform sampler2D u_channel1;  // Upscaled G channel (256×256, 4 values per pixel)
        uniform sampler2D u_channel2;  // Upscaled B channel (256×256, 4 values per pixel)
        uniform sampler2D u_original;  // Original image (256×256)
        uniform vec2 u_inputSize;      // 256×256

        // Bicubic weight function (Catmull-Rom)
        float bicubic_weight(float t) {
            float abs_t = abs(t);
            if (abs_t >= 2.0) {
                return 0.0;
            }

            float t2 = t * t;
            float t3 = abs_t * t2;

            if (abs_t <= 1.0) {
                return 1.5 * t3 - 2.5 * t2 + 1.0;
            } else {
                return -0.5 * t3 + 2.5 * t2 - 4.0 * abs_t + 2.0;
            }
        }

        // Bicubic sampling function
        vec3 sampleBicubic(sampler2D tex, vec2 tex_coord) {
            vec2 tex_size = u_inputSize;
            vec2 pixel_coord = tex_coord * tex_size - 0.5;
            vec2 base_coord = floor(pixel_coord);
            vec2 fract_coord = pixel_coord - base_coord;

            vec3 result = vec3(0.0);
            float weight_sum = 0.0;

            // Sample 4×4 neighborhood for bicubic
            for (int y = -1; y <= 2; y++) {
                for (int x = -1; x <= 2; x++) {
                    vec2 sample_coord = (base_coord + vec2(float(x), float(y)) + 0.5) / tex_size;
                    vec3 sample_color = texture(tex, sample_coord).rgb;

                    float weight_x = bicubic_weight(fract_coord.x - float(x));
                    float weight_y = bicubic_weight(fract_coord.y - float(y));
                    float weight = weight_x * weight_y;

                    result += sample_color * weight;
                    weight_sum += weight;
                }
            }

            // Normalize
            if (weight_sum > 0.0) {
                result = result / weight_sum;
            }

            return result;
        }

        void main() {

            vec2 inputCoord = v_texCoord * u_inputSize;

            // Output coordinates (512×512)
            vec2 outputCoord = inputCoord * 2.0;

            // Determine which channel to read based on 2×2 block position
            float x = inputCoord.x;
            float y = inputCoord.y;

            uint x_floor = uint(fract(x) * 2.0);
            uint y_floor = uint(fract(y) * 2.0);
            uint c_index = x_floor + y_floor * 2u;

            // Integer version for texelFetch
            ivec2 inputCoordU = ivec2(inputCoord);

            // Read pixel shuffle values from all three channels
            vec4 pixel0 = texelFetch(u_channel0, inputCoordU, 0);
            vec4 pixel1 = texelFetch(u_channel1, inputCoordU, 0);
            vec4 pixel2 = texelFetch(u_channel2, inputCoordU, 0);

            float value0 = pixel0[c_index];
            float value1 = pixel1[c_index];
            float value2 = pixel2[c_index];

            // Bicubic sample the original image
            vec3 bicubic = sampleBicubic(u_original, v_texCoord);

            // Combine: bicubic + neural network enhancement
            outColor = vec4(bicubic+ vec3(value0, value1, value2), 1.0);
        }`}setupUniforms(){const t=this.gl,e=t.getUniformLocation(this.program,"u_inputSize");t.uniform2f(e,this.resolution.width,this.resolution.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.inputTextures[0]);const i=t.getUniformLocation(this.program,"u_channel0");t.uniform1i(i,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.inputTextures[1]);const r=t.getUniformLocation(this.program,"u_channel1");t.uniform1i(r,1),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,this.inputTextures[2]);const o=t.getUniformLocation(this.program,"u_channel2");t.uniform1i(o,2),t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,this.inputTextures[3]),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR);const c=t.getUniformLocation(this.program,"u_original");t.uniform1i(c,3),t.viewport(0,0,2*this.resolution.width,2*this.resolution.height)}run(){const t=this.gl;t.useProgram(this.program),t.bindVertexArray(this.vao),t.bindFramebuffer(t.FRAMEBUFFER,this.framebuffer),t.viewport(0,0,2*this.resolution.width,2*this.resolution.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),this.setupUniforms(),t.drawArrays(t.TRIANGLES,0,6)}}n.default=a},12(l,n,u){const d=u(676);n.default=class{constructor(a,m,t){this.buffers=[],this.context=(0,d.getRuntimeContext)(),this.gl=this.context.gl,this.resolution=this.context.resolution,this.inputTextures=a,this.outputTexture=m,this.weights=t}vertexShader(){return`#version 300 es
        in vec2 a_position;
        in vec2 a_texCoord;
        out vec2 v_texCoord;

        void main() {
            gl_Position = vec4(a_position, 0.0, 1.0);
            // Flip Y axis (WebGL Y=0 at bottom, textures Y=0 at top)
            v_texCoord = vec2(a_texCoord.x, 1.0 - a_texCoord.y);
        }`}fragmentShader(){throw new Error("fragmentShader() must be implemented by subclass")}compileShader(a,m){const t=this.gl,e=t.createShader(a);if(!e)throw new Error(`Failed to create shader for ${this.label}`);if(t.shaderSource(e,m),t.compileShader(e),!t.getShaderParameter(e,t.COMPILE_STATUS)){const i=t.getShaderInfoLog(e);throw new Error(`Shader compile error in ${this.label}: ${i}

Source:
${m}`)}return e}createProgram(){const a=this.gl,m=this.compileShader(a.VERTEX_SHADER,this.vertexShader()),t=this.compileShader(a.FRAGMENT_SHADER,this.fragmentShader()),e=a.createProgram();if(!e)throw new Error(`Failed to create program for ${this.label}`);if(a.attachShader(e,m),a.attachShader(e,t),a.linkProgram(e),!a.getProgramParameter(e,a.LINK_STATUS)){const i=a.getProgramInfoLog(e);throw new Error(`Program link error in ${this.label}: ${i}`)}this.program=e,a.deleteShader(m),a.deleteShader(t)}setupGeometry(){const a=this.gl,m=a.createVertexArray();if(!m)throw new Error(`Failed to create VAO for ${this.label}`);a.bindVertexArray(m);const t=new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e=a.createBuffer();this.buffers.push(e),a.bindBuffer(a.ARRAY_BUFFER,e),a.bufferData(a.ARRAY_BUFFER,t,a.STATIC_DRAW);const i=a.getAttribLocation(this.program,"a_position");a.enableVertexAttribArray(i),a.vertexAttribPointer(i,2,a.FLOAT,!1,0,0);const r=new Float32Array([0,1,1,1,0,0,0,0,1,1,1,0]),o=a.createBuffer();this.buffers.push(o),a.bindBuffer(a.ARRAY_BUFFER,o),a.bufferData(a.ARRAY_BUFFER,r,a.STATIC_DRAW);const c=a.getAttribLocation(this.program,"a_texCoord");a.enableVertexAttribArray(c),a.vertexAttribPointer(c,2,a.FLOAT,!1,0,0),this.vao=m}defaultSetup(){this.createProgram(),this.setupGeometry()}setupUniforms(){throw new Error("setupUniforms() must be implemented by subclass")}run(){const a=this.gl;a.useProgram(this.program),a.bindVertexArray(this.vao),a.bindFramebuffer(a.FRAMEBUFFER,this.framebuffer),this.framebuffer===null?a.viewport(0,0,this.context.canvas.width,this.context.canvas.height):a.viewport(0,0,this.resolution.width,this.resolution.height),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT),this.setupUniforms(),a.drawArrays(a.TRIANGLES,0,6)}destroy(){const a=this.gl;this.program&&a.deleteProgram(this.program),this.vao&&a.deleteVertexArray(this.vao),this.buffers.forEach(m=>a.deleteBuffer(m)),this.buffers=[],this.program=null,this.vao=null}}},737(l,n,u){const d=u(12);class a extends d.default{constructor(t,e=!1){super([t],null),this.label="Passthrough",this.framebuffer=null,this.flipY=e}vertexShader(){return`#version 300 es
        in vec2 a_position;
        in vec2 a_texCoord;
        out vec2 v_texCoord;
        uniform float u_flipY;

        void main() {
            gl_Position = vec4(a_position, 0.0, 1.0);
            v_texCoord = vec2(a_texCoord.x, mix(a_texCoord.y, 1.0 - a_texCoord.y, u_flipY));
        }`}fragmentShader(){return`#version 300 es
        precision highp float;

        in vec2 v_texCoord;
        out vec4 outColor;

        uniform sampler2D u_input;

        void main() {
            outColor = texture(u_input, v_texCoord);
        }`}setupUniforms(){const t=this.gl;t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.inputTextures[0]);const e=t.getUniformLocation(this.program,"u_input");t.uniform1i(e,0);const i=t.getUniformLocation(this.program,"u_flipY");t.uniform1f(i,this.flipY?1:0)}}n.default=a},811(l,n){function u(a){const m=Math.ceil(a/4),t=Math.min(4,m);return{nBlocks:m,gridW:t,gridH:Math.ceil(m/t)}}function d(a){const m=9*a.in_vec4s*a.out_vec4s,t=4*m,e=t+a.out_vec4s,i=e+a.out_vec4s,r=n.WEIGHT_TEX_WIDTH;return{nMat:m,biasBase:t,alphaBase:e,totalTexels:i,width:r,height:Math.ceil(i/r)}}n.WEIGHT_TEX_WIDTH=void 0,n.atlasGrid=u,n.atlasDims=function(a,m,t){const{gridW:e,gridH:i}=u(t);return{width:e*a,height:i*m}},n.weightLayout=d,n.encodeWeightTexture=function(a){const{nMat:m,biasBase:t,alphaBase:e,width:i,height:r}=d(a),o=new Float32Array(i*r*4);if(ArrayBuffer.isView(a.matrices))o.set(a.matrices.subarray(0,16*m),0);else for(let c=0;c<m;c++){const x=a.matrices[c];for(let b=0;b<4;b++){const w=4*(4*c+b);o[w+0]=x[4*b+0],o[w+1]=x[4*b+1],o[w+2]=x[4*b+2],o[w+3]=x[4*b+3]}}for(let c=0;c<a.out_vec4s;c++){const x=4*(t+c);for(let b=0;b<4;b++)o[x+b]=a.bias[4*c+b]}if(a.alpha)for(let c=0;c<a.out_vec4s;c++){const x=4*(e+c);for(let b=0;b<4;b++)o[x+b]=a.alpha[4*c+b]}return o},n.WEIGHT_TEX_WIDTH=1024},209(l,n,u){const d=u(12);class a extends d.default{constructor(t,e,i){super(t,e,i)}activeTile(){var t;return(t=this.context.activeTileResolution)!==null&&t!==void 0?t:this.context.processResolution}vertexShader(){return`#version 300 es
        in vec2 a_position;
        void main() {
            gl_Position = vec4(a_position, 0.0, 1.0);
        }`}setupGeometry(){const t=this.gl,e=t.createVertexArray();if(!e)throw new Error(`Failed to create VAO for ${this.label}`);t.bindVertexArray(e);const i=new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),r=t.createBuffer();this.buffers.push(r),t.bindBuffer(t.ARRAY_BUFFER,r),t.bufferData(t.ARRAY_BUFFER,i,t.STATIC_DRAW);const o=t.getAttribLocation(this.program,"a_position");t.enableVertexAttribArray(o),t.vertexAttribPointer(o,2,t.FLOAT,!1,0,0),this.vao=e}bindOutputViewport(){const t=this.outputDims(this.activeTile());this.gl.viewport(0,0,t.width,t.height)}}n.default=a},691(l,n,u){const d=u(209),a=u(811);class m extends d.default{constructor(e,i,r){super(e,i,r),this.weightTexture=null,this.label=`RealESRGANConv2DPReLU(${r.name})`}outputDims(e){return(0,a.atlasDims)(e.width,e.height,this.weights.out_channels)}fragmentShader(){return`#version 300 es
        precision highp float;
        precision highp int;
        precision highp sampler2D;

        uniform sampler2D u_input;
        uniform sampler2D u_weights;
        uniform int u_W;
        uniform int u_H;
        uniform int u_inVec4s;
        uniform int u_outVec4s;
        uniform int u_gridWIn;
        uniform int u_gridWOut;
        uniform int u_applyPrelu;

        out vec4 outColor;

        const int WTW = ${a.WEIGHT_TEX_WIDTH};

        vec4 fetchW(int t) {
            return texelFetch(u_weights, ivec2(t % WTW, t / WTW), 0);
        }

        void main() {
            int ax = int(gl_FragCoord.x);
            int ay = int(gl_FragCoord.y);
            int x  = ax % u_W;
            int bx = ax / u_W;
            int y  = ay % u_H;
            int by = ay / u_H;
            int ov = by * u_gridWOut + bx;

            if (ov >= u_outVec4s) {
                outColor = vec4(0.0);
                return;
            }

            int nMat = 9 * u_inVec4s * u_outVec4s;
            vec4 acc = fetchW(nMat * 4 + ov);   // bias

            for (int iv = 0; iv < u_inVec4s; iv++) {
                int ibx = (iv % u_gridWIn) * u_W;
                int iby = (iv / u_gridWIn) * u_H;
                for (int ky = 0; ky < 3; ky++) {
                    int sy = y + ky - 1;
                    if (sy < 0 || sy >= u_H) continue;
                    for (int kx = 0; kx < 3; kx++) {
                        int sx = x + kx - 1;
                        if (sx < 0 || sx >= u_W) continue;
                        vec4 v = texelFetch(u_input, ivec2(ibx + sx, iby + sy), 0);
                        int m = ((ky * 3 + kx) * u_inVec4s + iv) * u_outVec4s + ov;
                        mat4 M = mat4(fetchW(m * 4 + 0), fetchW(m * 4 + 1),
                                      fetchW(m * 4 + 2), fetchW(m * 4 + 3));
                        acc += M * v;
                    }
                }
            }

            if (u_applyPrelu == 1) {
                vec4 alpha = fetchW(nMat * 4 + u_outVec4s + ov);
                acc = max(acc, vec4(0.0)) + alpha * min(acc, vec4(0.0));
            }

            outColor = acc;
        }`}defaultSetup(){super.defaultSetup(),this.createWeightTexture()}createWeightTexture(){const e=this.gl,{width:i,height:r}=(0,a.weightLayout)(this.weights),o=e.createTexture();if(!o)throw new Error(`Failed to create weight texture for ${this.label}`);e.bindTexture(e.TEXTURE_2D,o),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA32F,i,r,0,e.RGBA,e.FLOAT,(0,a.encodeWeightTexture)(this.weights)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),this.weightTexture=o}destroy(){this.weightTexture&&this.gl.deleteTexture(this.weightTexture),this.weightTexture=null,super.destroy()}setupUniforms(){const e=this.gl,i=this.weights,r=this.activeTile();e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.inputTextures[0]),e.uniform1i(e.getUniformLocation(this.program,"u_input"),0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,this.weightTexture),e.uniform1i(e.getUniformLocation(this.program,"u_weights"),1),e.uniform1i(e.getUniformLocation(this.program,"u_W"),r.width),e.uniform1i(e.getUniformLocation(this.program,"u_H"),r.height),e.uniform1i(e.getUniformLocation(this.program,"u_inVec4s"),i.in_vec4s),e.uniform1i(e.getUniformLocation(this.program,"u_outVec4s"),i.out_vec4s),e.uniform1i(e.getUniformLocation(this.program,"u_gridWIn"),(0,a.atlasGrid)(i.in_channels).gridW),e.uniform1i(e.getUniformLocation(this.program,"u_gridWOut"),(0,a.atlasGrid)(i.out_channels).gridW),e.uniform1i(e.getUniformLocation(this.program,"u_applyPrelu"),i.type==="conv_prelu"?1:0),this.bindOutputViewport()}}n.default=m},201(l,n,u){const d=u(209),a=u(811);class m extends d.default{constructor(){super(...arguments),this.label="RealESRGANIngest"}outputDims(e){return(0,a.atlasDims)(e.width,e.height,3)}fragmentShader(){return`#version 300 es
        precision highp float;
        uniform sampler2D u_src;
        out vec4 outColor;
        void main() {
            vec4 px = texelFetch(u_src, ivec2(gl_FragCoord.xy), 0);
            outColor = vec4(px.rgb, 0.0);
        }`}setupUniforms(){const e=this.gl;e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.inputTextures[0]),e.uniform1i(e.getUniformLocation(this.program,"u_src"),0),this.bindOutputViewport()}}n.default=m},38(l,n,u){const d=u(209),a=u(811);class m extends d.default{constructor(){super(...arguments),this.label="RealESRGANOutputX4"}outputDims(e){return{width:4*e.width,height:4*e.height}}fragmentShader(){return`#version 300 es
        precision highp float;
        precision highp int;
        precision highp sampler2D;

        uniform sampler2D u_final;   // 48ch final-conv atlas
        uniform sampler2D u_image;   // RGBA8 source (residual)
        uniform int u_W;
        uniform int u_H;
        uniform int u_gridWFinal;

        out vec4 outColor;

        float fetchChannel(int ic, int x, int y) {
            int b  = ic / 4;
            int k  = ic % 4;
            int bx = (b % u_gridWFinal) * u_W;
            int by = (b / u_gridWFinal) * u_H;
            vec4 t = texelFetch(u_final, ivec2(bx + x, by + y), 0);
            return k == 0 ? t.x : k == 1 ? t.y : k == 2 ? t.z : t.w;
        }

        void main() {
            int ox = int(gl_FragCoord.x);
            int oy = int(gl_FragCoord.y);
            int x  = ox / 4;
            int dx = ox % 4;
            int y  = oy / 4;
            int dy = oy % 4;

            int sub = dy * 4 + dx;
            vec3 ps = vec3(fetchChannel(0 * 16 + sub, x, y),
                           fetchChannel(1 * 16 + sub, x, y),
                           fetchChannel(2 * 16 + sub, x, y));

            vec3 nn = texelFetch(u_image, ivec2(x, y), 0).rgb;

            outColor = vec4(ps + nn, 1.0);
        }`}setupUniforms(){const e=this.gl,i=this.activeTile();e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.inputTextures[0]),e.uniform1i(e.getUniformLocation(this.program,"u_final"),0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,this.inputTextures[1]),e.uniform1i(e.getUniformLocation(this.program,"u_image"),1),e.uniform1i(e.getUniformLocation(this.program,"u_W"),i.width),e.uniform1i(e.getUniformLocation(this.program,"u_H"),i.height),e.uniform1i(e.getUniformLocation(this.program,"u_gridWFinal"),(0,a.atlasGrid)(48).gridW),this.bindOutputViewport()}}n.default=m},381(l,n,u){const d=u(12);class a extends d.default{constructor(t,e,i,r=!1){super([t],null),this.label="BicubicDownscale",this.framebuffer=null,this.inputWidth=e,this.inputHeight=i,this.flipY=r}vertexShader(){return`#version 300 es
        in vec2 a_position;
        in vec2 a_texCoord;
        out vec2 v_texCoord;
        uniform float u_flipY;

        void main() {
            gl_Position = vec4(a_position, 0.0, 1.0);
            v_texCoord = vec2(a_texCoord.x, mix(a_texCoord.y, 1.0 - a_texCoord.y, u_flipY));
        }`}fragmentShader(){return`#version 300 es
        precision highp float;

        in vec2 v_texCoord;
        out vec4 outColor;

        uniform sampler2D u_input;
        uniform vec2 u_inputSize;

        float bicubic_weight(float t) {
            float abs_t = abs(t);
            if (abs_t >= 2.0) {
                return 0.0;
            }
            float t2 = t * t;
            float t3 = abs_t * t2;
            if (abs_t <= 1.0) {
                return 1.5 * t3 - 2.5 * t2 + 1.0;
            } else {
                return -0.5 * t3 + 2.5 * t2 - 4.0 * abs_t + 2.0;
            }
        }

        void main() {
            vec2 pixel_coord = v_texCoord * u_inputSize - 0.5;
            vec2 base_coord = floor(pixel_coord);
            vec2 fract_coord = pixel_coord - base_coord;

            vec3 result = vec3(0.0);
            float weight_sum = 0.0;

            for (int y = -1; y <= 2; y++) {
                for (int x = -1; x <= 2; x++) {
                    vec2 sample_coord = (base_coord + vec2(float(x), float(y)) + 0.5) / u_inputSize;
                    vec3 sample_color = texture(u_input, sample_coord).rgb;

                    float weight_x = bicubic_weight(fract_coord.x - float(x));
                    float weight_y = bicubic_weight(fract_coord.y - float(y));
                    float weight = weight_x * weight_y;

                    result += sample_color * weight;
                    weight_sum += weight;
                }
            }

            if (weight_sum > 0.0) {
                result = result / weight_sum;
            }

            outColor = vec4(result, 1.0);
        }`}setupUniforms(){const t=this.gl;t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.inputTextures[0]);const e=t.getUniformLocation(this.program,"u_input");t.uniform1i(e,0);const i=t.getUniformLocation(this.program,"u_inputSize");t.uniform2f(i,this.inputWidth,this.inputHeight);const r=t.getUniformLocation(this.program,"u_flipY");t.uniform1f(r,this.flipY?1:0)}}n.default=a},959(l,n){n.default=class{constructor(u){this.context=u;const d=this.gl=this.context.gl,a=(t,e)=>{const i=d.createShader(t);if(d.shaderSource(i,e),d.compileShader(i),!d.getShaderParameter(i,d.COMPILE_STATUS))throw new Error(`[InputResampler] shader compile failed: ${d.getShaderInfoLog(i)}`);return i},m=d.createProgram();if(d.attachShader(m,a(d.VERTEX_SHADER,`#version 300 es
void main() {
    // Fullscreen triangle from gl_VertexID — no attributes.
    vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`)),d.attachShader(m,a(d.FRAGMENT_SHADER,`#version 300 es
precision highp float;
precision highp int;

uniform sampler2D u_src;
uniform int u_axis;        // 0 = horizontal, 1 = vertical
uniform int u_srcLen;      // source length along the axis
uniform float u_scale;     // source px per output px along the axis
out vec4 outColor;

float catmullRom(float t) {
    t = abs(t);
    if (t >= 2.0) return 0.0;
    float t2 = t * t, t3 = t2 * t;
    return t <= 1.0 ? 1.5 * t3 - 2.5 * t2 + 1.0 : -0.5 * t3 + 2.5 * t2 - 4.0 * t + 2.0;
}

void main() {
    ivec2 o = ivec2(gl_FragCoord.xy);
    float stretch = max(u_scale, 1.0);
    float center = (float(u_axis == 0 ? o.x : o.y) + 0.5) * u_scale;
    int lo = int(floor(center - 2.0 * stretch));
    int n = int(ceil(center + 2.0 * stretch)) - lo + 1;

    vec3 acc = vec3(0.0);
    float wsum = 0.0;
    for (int j = 0; j < 96; j++) {
        if (j >= n) break;
        int i = lo + j;
        float w = catmullRom((float(i) + 0.5 - center) / stretch);
        if (w == 0.0) continue;
        int c = clamp(i, 0, u_srcLen - 1);
        ivec2 p = u_axis == 0 ? ivec2(c, o.y) : ivec2(o.x, c);
        acc += texelFetch(u_src, p, 0).rgb * w;
        wsum += w;
    }
    outColor = vec4(acc / wsum, 1.0);
}`)),d.linkProgram(m),!d.getProgramParameter(m,d.LINK_STATUS))throw new Error(`[InputResampler] program link failed: ${d.getProgramInfoLog(m)}`);this.program=m,this.vao=d.createVertexArray(),this.fbo=d.createFramebuffer(),this.loc={src:d.getUniformLocation(m,"u_src"),axis:d.getUniformLocation(m,"u_axis"),srcLen:d.getUniformLocation(m,"u_srcLen"),scale:d.getUniformLocation(m,"u_scale")}}run(u,d,a){const m=this.gl,t=this.context,e=u.width,i=u.height,r=t.createTextureFromSource("resample_src",u,e,i),o=t.texture(`resample_tmp_${d}x${i}`,{width:d,height:i,format:m.RGBA32F}),c=t.texture(`resample_out_${d}x${a}`,{width:d,height:a,format:m.RGBA});return m.useProgram(this.program),m.bindVertexArray(this.vao),m.bindFramebuffer(m.FRAMEBUFFER,this.fbo),m.activeTexture(m.TEXTURE0),m.uniform1i(this.loc.src,0),this.pass(r,o,d,i,0,e,e/d),this.pass(o,c,d,a,1,i,i/a),m.bindFramebuffer(m.FRAMEBUFFER,null),m.bindVertexArray(null),c}pass(u,d,a,m,t,e,i){const r=this.gl;r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,d,0),r.viewport(0,0,a,m),r.bindTexture(r.TEXTURE_2D,u),r.uniform1i(this.loc.axis,t),r.uniform1i(this.loc.srcLen,e),r.uniform1f(this.loc.scale,i),r.drawArrays(r.TRIANGLES,0,3)}cleanup(){const u=this.gl;u.deleteProgram(this.program),u.deleteVertexArray(this.vao),u.deleteFramebuffer(this.fbo)}}},582(l,n,u){const d=u(472),a=u(805),m=u(27),t=u(768),e=u(225),i=u(300);class r extends d.default{constructor(c){super(c)}model(){const c=[],x=this.weights.layers,b=this.context,w=b.gl,T=b.texture("input",{format:w.RGBA});for(let R=0;R<4;R++){const S=R===0?"conv2d_tf":`conv2d_tf${R}`,M=new a.default([T],b.texture(S,{format:w.RGBA32F}),x[S]);M.framebuffer=b.framebuffer(`${S}_fb`,[S]),c.push(M)}for(let R=1;R<7;R++){const S=R===1?"conv2d_tf":`conv2d_${R-1}_tf`,M=[];for(let W=0;W<4;W++)W===0?M.push(b.texture(S)):M.push(b.texture(S+`${W}`));for(let W=0;W<4;W++){const k=W===0?`conv2d_${R}_tf`:`conv2d_${R}_tf${W}`,A=new m.default(M,b.texture(k,{format:w.RGBA32F}),x[k]);A.framebuffer=b.framebuffer(`${k}_fb`,[k]),c.push(A)}}for(let R=0;R<3;R++){const S=[],M=[],W=[],k=[];for(let X=0;X<7;X++){const V=X===0?"conv2d_tf":`conv2d_${X}_tf`;S.push(b.texture(V)),M.push(b.texture(V+"1")),W.push(b.texture(V+"2")),k.push(b.texture(V+"3"))}const A=R===0?"conv2d_last_tf":`conv2d_last_tf${R}`,v=new t.default(S,b.texture(`conv2d_last_${R}_pt1`,{format:w.RGBA32F}),x[A],0);v.framebuffer=b.framebuffer(`conv2d_last_${R}_pt1_fb`,[`conv2d_last_${R}_pt1`]),c.push(v);const z=new t.default(M,b.texture(`conv2d_last_${R}_pt2`,{format:w.RGBA32F}),x[A],1);z.framebuffer=b.framebuffer(`conv2d_last_${R}_pt2_fb`,[`conv2d_last_${R}_pt2`]),c.push(z);const ee=new t.default(W,b.texture(`conv2d_last_${R}_pt3`,{format:w.RGBA32F}),x[A],2);ee.framebuffer=b.framebuffer(`conv2d_last_${R}_pt3_fb`,[`conv2d_last_${R}_pt3`]),c.push(ee);const G=new t.default(k,b.texture(`conv2d_last_${R}_pt4`,{format:w.RGBA32F}),x[A],3);G.framebuffer=b.framebuffer(`conv2d_last_${R}_pt4_fb`,[`conv2d_last_${R}_pt4`]),c.push(G);const ae=new e.default([b.texture(`conv2d_last_${R}_pt1`),b.texture(`conv2d_last_${R}_pt2`),b.texture(`conv2d_last_${R}_pt3`),b.texture(`conv2d_last_${R}_pt4`)],b.texture(A,{format:w.RGBA32F}),x[A]);ae.framebuffer=b.framebuffer(`${A}_fb`,[A]),c.push(ae)}const L=b.texture("output",{format:w.RGBA,width:2*b.resolution.width,height:2*b.resolution.height}),U=new i.default([b.texture("conv2d_last_tf"),b.texture("conv2d_last_tf1"),b.texture("conv2d_last_tf2"),T],L);return U.framebuffer=b.framebuffer("output_fb",["output"]),c.push(U),c}async feedForward(c){await super.feedForward(c),this.layers.length>0&&(this.layers[this.layers.length-1].inputTextures[3]=this.context.input),this.layers.length>3&&(this.layers[0].inputTextures[0]=this.context.input,this.layers[1].inputTextures[0]=this.context.input,this.layers[2].inputTextures[0]=this.context.input,this.layers[3].inputTextures[0]=this.context.input)}}n.default=r},749(l,n,u){const d=u(472),a=u(805),m=u(261),t=u(232),e=u(51),i=u(300);class r extends d.default{constructor(c){super(c)}model(){const c=[],x=this.weights.layers,b=this.context,w=b.gl,T=b.texture("input",{format:w.RGBA}),L=new a.default([T],b.texture("conv2d_tf",{format:w.RGBA32F}),x.conv2d_tf);L.framebuffer=b.framebuffer("conv2d_tf_fb",["conv2d_tf"]),c.push(L);const U=new a.default([T],b.texture("conv2d_tf1",{format:w.RGBA32F}),x.conv2d_tf1);U.framebuffer=b.framebuffer("conv2d_tf1_fb",["conv2d_tf1"]),c.push(U);for(let M=1;M<7;M++){const W=M===1?"conv2d_tf":`conv2d_${M-1}_tf`,k=new m.default([b.texture(W),b.texture(W+"1")],b.texture(`conv2d_${M}_tf`,{format:w.RGBA32F}),x[`conv2d_${M}_tf`]);k.framebuffer=b.framebuffer(`conv2d_${M}_tf_fb`,[`conv2d_${M}_tf`]),c.push(k);const A=new m.default([b.texture(W),b.texture(W+"1")],b.texture(`conv2d_${M}_tf1`,{format:w.RGBA32F}),x[`conv2d_${M}_tf1`]);A.framebuffer=b.framebuffer(`conv2d_${M}_tf1_fb`,[`conv2d_${M}_tf1`]),c.push(A)}for(let M=0;M<3;M++){const W=[],k=[];for(let G=0;G<7;G++){const ae=G===0?"conv2d_tf":`conv2d_${G}_tf`;W.push(b.texture(ae)),k.push(b.texture(ae+"1"))}const A=M===0?"conv2d_last_tf":`conv2d_last_tf${M}`,v=new t.default(W,b.texture(`conv2d_last_${M}_pt1`,{format:w.RGBA32F}),x[A],!0);v.framebuffer=b.framebuffer(`conv2d_last_${M}_pt1_fb`,[`conv2d_last_${M}_pt1`]),c.push(v);const z=new t.default(k,b.texture(`conv2d_last_${M}_pt2`,{format:w.RGBA32F}),x[A],!1);z.framebuffer=b.framebuffer(`conv2d_last_${M}_pt2_fb`,[`conv2d_last_${M}_pt2`]),c.push(z);const ee=new e.default([b.texture(`conv2d_last_${M}_pt1`),b.texture(`conv2d_last_${M}_pt2`)],b.texture(A,{format:w.RGBA32F}),x[A]);ee.framebuffer=b.framebuffer(`${A}_fb`,[A]),c.push(ee)}const R=b.texture("output",{format:w.RGBA,width:2*b.resolution.width,height:2*b.resolution.height}),S=new i.default([b.texture("conv2d_last_tf"),b.texture("conv2d_last_tf1"),b.texture("conv2d_last_tf2"),T],R);return S.framebuffer=b.framebuffer("output_fb",["output"]),c.push(S),c}async feedForward(c){await super.feedForward(c),this.layers.length>0&&(this.layers[this.layers.length-1].inputTextures[3]=this.context.input),this.layers.length>1&&(this.layers[0].inputTextures[0]=this.context.input,this.layers[1].inputTextures[0]=this.context.input)}}n.default=r},472(l,n,u){const d=u(676);n.default=class{constructor(a){this.weights=a,this.context=(0,d.getRuntimeContext)(),this.layers=this.model()}model(){return[]}destroy(){this.layers.forEach(a=>a.destroy()),this.layers=[]}lastLayer(){return this.layers[this.layers.length-1]}async feedForward(a){if(this.context.gl,a){const m=a instanceof ImageBitmap?a:await createImageBitmap(a);this.context.input=this.context.createTextureFromImage("input",m),this.layers.length>0&&(this.layers[0].inputTextures[0]=this.context.input)}this.layers.forEach(m=>{m.run()})}}},791(l,n,u){n.NetworkTilePadding=n.NetworkBytesPerPixel=n.NetworkFragmentUniformVectors=n.NetworkScales=n.NetworkList=n.N_=n.HY=void 0,n.networkArchitecture=function(t){if(Object.prototype.hasOwnProperty.call(n.HY,t))return n.HY[t];throw n.N_.includes(t)?new Error(`Network ${t} is not supported on WebGL; use @websr/websr with WebGPU`):new Error(`Network ${t} is not defined or implemented`)};const d=u(749),a=u(582),m=u(560);n.HY={"websr/cnn-s":"anime4k/cnn-2x-l","websr/cnn-m":"anime4k/cnn-2x-16","realesrgan/x4v3":"realesrgan/x4v3","anime4k/cnn-2x-l":"anime4k/cnn-2x-l","anime4k/cnn-2x-16":"anime4k/cnn-2x-16"},n.N_=["websr/cnn-xs","websr/cnn-l","websr/gan-s","websr/gan-m","sr2/cnn-2x-xs","anime4k/cnn-2x-s","anime4k/cnn-2x-m","anime4k/cnn-2x-28","anime4k/cnn-restore-s","anime4k/cnn-restore-m","anime4k/cnn-restore-l","sb2702/blur-poc"],n.NetworkList={"anime4k/cnn-2x-l":d.default,"anime4k/cnn-2x-16":a.default,"realesrgan/x4v3":m.default},n.NetworkScales={"anime4k/cnn-2x-l":2,"anime4k/cnn-2x-16":2,"realesrgan/x4v3":4},n.NetworkFragmentUniformVectors={"anime4k/cnn-2x-l":146,"anime4k/cnn-2x-16":290,"realesrgan/x4v3":16},n.NetworkBytesPerPixel={"anime4k/cnn-2x-l":368,"anime4k/cnn-2x-16":688,"realesrgan/x4v3":1024},n.NetworkTilePadding={"anime4k/cnn-2x-l":12,"anime4k/cnn-2x-16":12,"realesrgan/x4v3":34}},560(l,n,u){const d=u(472),a=u(201),m=u(691),t=u(38),e=u(811);class i extends d.default{model(){const o=this.context,c=o.gl,x=[],b=o.resolution.width,w=o.resolution.height,T=this.weights.layers,L=o.texture("input",{format:c.RGBA}),U=(0,e.atlasDims)(b,w,3),R=(0,e.atlasDims)(b,w,64),S=(0,e.atlasDims)(b,w,48),M=o.texture("x4v3_input",{width:U.width,height:U.height}),W=o.texture("x4v3_act_a",{width:R.width,height:R.height}),k=o.texture("x4v3_act_b",{width:R.width,height:R.height}),A=o.texture("x4v3_final",{width:S.width,height:S.height}),v=o.texture("output",{width:4*b,height:4*w}),z=new a.default([L],M);z.framebuffer=o.framebuffer("x4v3_input_fb",["x4v3_input"]),x.push(z);for(let V=0;V<T.length-1;V++){const I=V===0?M:V%2==1?W:k,B=V%2==0?W:k,te=V%2==0?"x4v3_act_a":"x4v3_act_b",J=new m.default([I],B,T[V]);J.framebuffer=o.framebuffer(`${te}_fb`,[te]),x.push(J)}const ee=T.length-1,G=(ee-1)%2==0?W:k,ae=new m.default([G],A,T[ee]);ae.framebuffer=o.framebuffer("x4v3_final_fb",["x4v3_final"]),x.push(ae);const X=new t.default([A,L],v);return X.framebuffer=o.framebuffer("output_fb",["output"]),x.push(X),x}async feedForward(o){await super.feedForward(o),this.layers.length>0&&this.context.input&&(this.layers[0].inputTextures[0]=this.context.input,this.lastLayer().inputTextures[1]=this.context.input)}}n.default=i},697(l,n,u){const d=u(676),a=u(381),m=u(737),t=u(959),e=u(185);n.default=class{constructor(i,r=!1,o,c=0){if(this.context=(0,d.getRuntimeContext)(),this.network=i,this.flipY=r,this.nominalTile=o??this.context.processResolution,this.padding=c,this.tiles=this.calculateTileGrid(),this.needsDownscale()){const x=this.context.scale,b=this.context.canvasResolution.width*x,w=this.context.canvasResolution.height*x,T=this.context.texture("upscaled_intermediate",{width:b,height:w,format:this.stitchFormat()});this.downscaleLayer=new a.default(T,b,w,r),this.downscaleLayer.defaultSetup()}console.log(`[WebSRWebGL]: Configured with ${this.tiles.length} tile(s)`)}setFlipY(i){this.flipY=i,this.passthrough&&(this.passthrough.flipY=i),this.downscaleLayer&&(this.downscaleLayer.flipY=i)}needsDownscale(){const i=this.context.scale,r=this.context.outputResolution;return r.width!==this.context.canvasResolution.width*i||r.height!==this.context.canvasResolution.height*i}needsResample(i){return(0,e.getSourceWidth)(i)!==this.context.canvasResolution.width||(0,e.getSourceHeight)(i)!==this.context.canvasResolution.height}isTiling(){return this.tiles.length>1}stitchFormat(){const i=this.context.gl;return this.padding>0?i.RGBA32F:i.RGBA}calculateTileGrid(){const i=[],r=this.nominalTile.width,o=this.nominalTile.height,c=this.context.canvasResolution.width,x=this.context.canvasResolution.height,b=this.padding,w=Math.min(this.context.processResolution.width,c),T=Math.min(this.context.processResolution.height,x);for(let L=0;L<x;L+=o)for(let U=0;U<c;U+=r){const R=Math.min(r,c-U),S=Math.min(o,x-L),M=Math.min(Math.max(0,U-b),c-w),W=Math.min(Math.max(0,L-b),x-T);i.push({srcX:U,srcY:L,dstX:U,dstY:L,width:R,height:S,pSrcX:M,pSrcY:W,pWidth:w,pHeight:T,innerX:U-M,innerY:L-W})}return i}async render(i,r){this.needsResample(i)||this.isTiling()?await this.renderTiled(i,r):await this.renderSingle(i,r),this.downscaleLayer&&this.downscaleLayer.run()}gpuDone(){const i=this.context.gl,r=i.fenceSync(i.SYNC_GPU_COMMANDS_COMPLETE,0);return r?(i.flush(),new Promise(o=>{const c=()=>{const x=i.clientWaitSync(r,0,0);x===i.ALREADY_SIGNALED||x===i.CONDITION_SATISFIED||x===i.WAIT_FAILED?(i.deleteSync(r),o()):setTimeout(c,4)};c()})):Promise.resolve()}async renderSingle(i,r){const o=i instanceof ImageBitmap?i:await createImageBitmap(i);this.context.activeTileResolution=this.context.processResolution,await this.network.feedForward(o);const c=this.context.textures.output;this.downscaleLayer?this.blitToIntermediate(c):(this.passthrough||(this.passthrough=(0,d.withContext)(this.context,()=>new m.default(c,this.flipY)),this.passthrough.defaultSetup()),this.passthrough.inputTextures[0]=c,this.passthrough.run()),r&&(await this.gpuDone(),r(1,1))}async renderTiled(i,r){const o=this.context.gl,c=this.context.scale,x=i instanceof ImageBitmap?i:await createImageBitmap(i),b=this.context.canvasResolution.width,w=this.context.canvasResolution.height;let T;this.needsResample(x)?(this.resampler||(this.resampler=new t.default(this.context)),T=this.resampler.run(x,b,w)):T=this.context.createTextureFromSource("full_input",x,b,w),this.fullInputFBO||(this.fullInputFBO=o.createFramebuffer()),o.bindFramebuffer(o.FRAMEBUFFER,this.fullInputFBO),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,T,0);const L=this.context.texture("input",{format:o.RGBA});let U;this.tileInputFBO||(this.tileInputFBO=o.createFramebuffer()),o.bindFramebuffer(o.FRAMEBUFFER,this.tileInputFBO),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,L,0),U=this.downscaleLayer?this.context.textures.upscaled_intermediate:this.context.texture("stitched_output",{width:b*c,height:w*c,format:this.stitchFormat()}),this.stitchTargetFBO||(this.stitchTargetFBO=o.createFramebuffer()),o.bindFramebuffer(o.FRAMEBUFFER,this.stitchTargetFBO),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,U,0),this.tileOutputFBO||(this.tileOutputFBO=o.createFramebuffer());for(let R=0;R<this.tiles.length;R++){const S=this.tiles[R];o.bindFramebuffer(o.READ_FRAMEBUFFER,this.fullInputFBO),o.bindFramebuffer(o.DRAW_FRAMEBUFFER,this.tileInputFBO),o.blitFramebuffer(S.pSrcX,S.pSrcY,S.pSrcX+S.pWidth,S.pSrcY+S.pHeight,0,0,S.pWidth,S.pHeight,o.COLOR_BUFFER_BIT,o.NEAREST),this.context.input=L,this.context.activeTileResolution={width:S.pWidth,height:S.pHeight},await this.network.feedForward();const M=this.context.textures.output;o.bindFramebuffer(o.FRAMEBUFFER,this.tileOutputFBO),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,M,0),o.bindFramebuffer(o.READ_FRAMEBUFFER,this.tileOutputFBO),o.bindFramebuffer(o.DRAW_FRAMEBUFFER,this.stitchTargetFBO),o.blitFramebuffer(S.innerX*c,S.innerY*c,(S.innerX+S.width)*c,(S.innerY+S.height)*c,S.dstX*c,S.dstY*c,(S.dstX+S.width)*c,(S.dstY+S.height)*c,o.COLOR_BUFFER_BIT,o.NEAREST),r&&(await this.gpuDone(),r(R+1,this.tiles.length))}this.downscaleLayer||(this.passthrough||(this.passthrough=(0,d.withContext)(this.context,()=>new m.default(U,this.flipY)),this.passthrough.defaultSetup()),this.passthrough.inputTextures[0]=U,this.passthrough.run())}cleanup(){const i=this.context.gl;this.fullInputFBO&&i.deleteFramebuffer(this.fullInputFBO),this.tileInputFBO&&i.deleteFramebuffer(this.tileInputFBO),this.tileOutputFBO&&i.deleteFramebuffer(this.tileOutputFBO),this.stitchTargetFBO&&i.deleteFramebuffer(this.stitchTargetFBO),this.fullInputFBO=void 0,this.tileInputFBO=void 0,this.tileOutputFBO=void 0,this.stitchTargetFBO=void 0,this.resampler&&this.resampler.cleanup(),this.resampler=void 0,this.passthrough&&this.passthrough.destroy(),this.passthrough=void 0,this.downscaleLayer&&this.downscaleLayer.destroy(),this.downscaleLayer=void 0}blitToIntermediate(i){const r=this.context.gl,o=this.context.scale,c=this.context.canvasResolution.width*o,x=this.context.canvasResolution.height*o;this.tileOutputFBO||(this.tileOutputFBO=r.createFramebuffer()),r.bindFramebuffer(r.FRAMEBUFFER,this.tileOutputFBO),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,i,0),this.stitchTargetFBO||(this.stitchTargetFBO=r.createFramebuffer());const b=this.context.textures.upscaled_intermediate;r.bindFramebuffer(r.FRAMEBUFFER,this.stitchTargetFBO),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,b,0),r.bindFramebuffer(r.READ_FRAMEBUFFER,this.tileOutputFBO),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,this.stitchTargetFBO),r.blitFramebuffer(0,0,c,x,0,0,c,x,r.COLOR_BUFFER_BIT,r.NEAREST)}}},676(l,n){let u;n.withContext=function(d,a){const m=u;u=d;try{return a()}finally{u=m}},n.getRuntimeContext=function(){if(!u)throw new Error("WebSRWebGL: layers must be constructed inside withContext()");return u}},185(l,n){function u(t){return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement}function d(t){return typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement}function a(t){return typeof ImageBitmap<"u"&&t instanceof ImageBitmap}function m(t){return typeof VideoFrame<"u"&&t instanceof VideoFrame}n.getGPUTier=function(t){if(!t)return 1;let e=t.tier;return e?(t.isMobile&&(e=Math.max(e-1,1)),e):1},n.getSourceWidth=function(t){return u(t)?t.videoWidth:d(t)?t.naturalWidth:m(t)?t.displayWidth:a(t)?t.width:0},n.getSourceHeight=function(t){return u(t)?t.videoHeight:d(t)?t.naturalHeight:m(t)?t.displayHeight:a(t)?t.height:0}},849(l,n){n.parseAnime4KWeights=a,n.parseX4VWeights=m,n.parseBinaryWeights=function(t){if(t.byteLength<4)throw new Error("parseBinaryWeights: file too short");const e=new DataView(t).getUint32(0,!0);if(e===u)return a(t);if(e===d)return m(t);throw e===5525077?new Error("parseBinaryWeights: UNT weights (websr/gan-*) are not supported on WebGL; use @websr/websr with WebGPU"):new Error(`parseBinaryWeights: unknown magic 0x${e.toString(16)} (expected A4K or X4V)`)};const u=4928577,d=5649496;function a(t){const e=new DataView(t),i=e.getUint32(0,!0);if(i!==u)throw new Error(`parseAnime4KWeights: unknown magic 0x${i.toString(16)} (expected A4K\\0)`);const r=e.getUint32(4,!0);if(r!==1)throw new Error(`parseAnime4KWeights: unsupported version ${r}`);const o=e.getUint32(8,!0),c=new TextDecoder,x={};let b=12;for(let w=0;w<o;w++){const T=e.getUint32(b,!0);b+=4;const L=c.decode(new Uint8Array(t,b,T));b+=T;const U=e.getUint32(b,!0);b+=4;const R=e.getUint32(b,!0);b+=4;const S=new Float32Array(t.slice(b,b+4*U));b+=4*U;const M=new Float32Array(t.slice(b,b+4*R));b+=4*R,x[L]={weights:S,bias:M}}return{name:"",layers:x}}function m(t){const e=new DataView(t);let i=0;const r=e.getUint32(i,!0);if(i+=4,r!==d)throw new Error(`parseX4VWeights: unknown magic 0x${r.toString(16)} (expected X4V\\0)`);const o=e.getUint32(i,!0);if(i+=4,o!==1)throw new Error(`parseX4VWeights: unsupported version ${o}`);const c=e.getUint32(i,!0);i+=4,i+=4;const x=new TextDecoder,b=[];for(let w=0;w<c;w++){const T=e.getUint32(i,!0);i+=4;const L=x.decode(new Uint8Array(t,i,T));i+=T;const U=e.getUint32(i,!0);i+=4;const R=e.getUint32(i,!0);i+=4;const S=e.getUint32(i,!0);i+=4;const M=e.getUint32(i,!0);i+=4;const W=e.getUint32(i,!0);i+=4;const k=e.getUint32(i,!0);i+=4;const A=new Float32Array(t.slice(i,i+4*M));i+=4*M;const v=new Float32Array(t.slice(i,i+4*W));i+=4*W;const z=k>0?new Float32Array(t.slice(i,i+4*k)):void 0;i+=4*k,b.push({name:L,type:U===1?"conv_prelu":"conv",in_channels:R,out_channels:S,in_vec4s:Math.ceil(R/4),out_vec4s:Math.ceil(S/4),matrices:A,bias:v,alpha:z})}return{version:o,layers:b}}}};const f={};function g(l){const n=f[l];if(n!==void 0)return n.exports;const u=f[l]={exports:{}};return p[l](u,u.exports,g),u.exports}let s={};return(()=>{let l=s;const n=g(311),u=g(697),d=g(791),a=g(185),m=g(849),t=g(676);class e{constructor(r){var o;this.tilePadding=0,this.initialized=!1;const c=(0,d.networkArchitecture)(r.network_name),x=(o=r.gl)!==null&&o!==void 0?o:e.initWebGL(r.canvas);if(!x)throw new Error("WebSRWebGL: WebGL2 with EXT_color_buffer_float is not available");if(r.gl&&r.gl.canvas!==r.canvas)throw new Error("WebSRWebGL: `gl` must be the WebGL2 context of `canvas` (use WebSRWebGL.initWebGL(canvas))");if(!x.getExtension("EXT_color_buffer_float"))throw new Error("WebSRWebGL: EXT_color_buffer_float is not available");e.checkNetwork(x,r.network_name,c),e.checkWeights(r.network_name,c,r.weights),this.params=Object.assign(Object.assign({},r),{gl:x}),this.gl=x,this.canvas=r.canvas,this.tier=(0,a.getGPUTier)(r.tier),this.scale=d.NetworkScales[c],r.resolution&&this.setup(this.networkInputResolution(r.resolution.width,r.resolution.height))}get resolution(){return this.canvasResolution}get architecture(){return(0,d.networkArchitecture)(this.params.network_name)}networkInputResolution(r,o){const c=this.params.inputScale&&this.params.inputScale>0?this.params.inputScale:1;return{width:Math.max(1,Math.round(r/c)),height:Math.max(1,Math.round(o/c))}}setup(r){this.cleanupAll(),this.canvasResolution=r,this.planTiles(r),this.initialize()}initialize(){var r;if(!this.processResolution||!this.canvasResolution)throw new Error("Cannot initialize without resolution");const o=this.architecture,c=this.context=new n.default(this.gl,this.processResolution,this.canvasResolution,this.canvas,this.scale,(r=this.params.debug)!==null&&r!==void 0&&r,this.params.outputResolution);this.network=(0,t.withContext)(c,()=>new d.NetworkList[o](this.params.weights)),this.network.layers.forEach(x=>{x.defaultSetup()}),this.renderer=(0,t.withContext)(c,()=>{var x;return new u.default(this.network,(x=this.params.flipY)!==null&&x!==void 0&&x,this.nominalTileResolution,this.tilePadding)}),this.initialized=!0}planTiles(r){const o=this.architecture,c=e.computeMaxTilePixels(o,this.tier),x=this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE),b=Math.floor(x/this.scale),w=e.computeOptimalGrid(r.width,r.height,c,b),T=d.NetworkTilePadding[o];let L=w,U=w;const R=S=>S.width<r.width||S.height<r.height;if(T>0&&R(L)){const S=W=>Math.min(W.width+2*T,r.width)*Math.min(W.height+2*T,r.height),M=L.width*L.height/S(L);L=e.computeOptimalGrid(r.width,r.height,Math.max(1,Math.floor(c*M)),Math.max(1,b-2*T)),U=R(L)?{width:Math.min(L.width+2*T,r.width),height:Math.min(L.height+2*T,r.height)}:L}this.nominalTileResolution=L,this.tilePadding=T,this.processResolution=U}static initWebGL(r){let o;if(r)o=r;else if(typeof OffscreenCanvas<"u")o=new OffscreenCanvas(1,1);else{if(typeof document>"u")return!1;o=document.createElement("canvas")}const c=o.getContext("webgl2",{preserveDrawingBuffer:!0});return!!c&&!!c.getExtension("EXT_color_buffer_float")&&c}static supportsNetwork(r,o){try{const c=(0,d.networkArchitecture)(r),x=o??e.initWebGL();return!!x&&(e.checkNetwork(x,r,c),!0)}catch{return!1}}static checkNetwork(r,o,c){const x=d.NetworkFragmentUniformVectors[c],b=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS);if(b<x)throw new Error(`Network ${o} needs ${x} fragment uniform vectors but this GPU's WebGL2 allows ${b} (MAX_FRAGMENT_UNIFORM_VECTORS); use a smaller network such as websr/cnn-s, or @websr/websr with WebGPU`)}static checkWeights(r,o,c){const x=c&&c.layers;let b=!1,w="";if(o==="realesrgan/x4v3")b=Array.isArray(x)&&x.length>0,w="X4V weights (weights/realesrgan/x4v3.bin, via WebSRWebGL.parseBinaryWeights)";else{const T=o==="anime4k/cnn-2x-l"?576:1152,L=x&&!Array.isArray(x)&&x.conv2d_1_tf;b=!!L&&!!L.weights&&L.weights.length===T,w=o==="anime4k/cnn-2x-l"?"Anime4K-format weights for the CNN-2x-L architecture (weights/websr/cnn-s.bin or weights/anime4k/cnn-2x-l-*.json)":"Anime4K-format weights for the 16-channel architecture (weights/websr/cnn-m.bin)"}if(!b)throw new Error(`Weights don't match network ${r}: expected ${w}`)}static computeMaxTilePixels(r,o=1){const c=d.NetworkBytesPerPixel[r];let x=1e8;return x=o==3?1e9:o==2?25e7:o==1?1e8:5e7,Math.floor(x/c)}static computeOptimalGrid(r,o,c,x=1/0){if(r*o<=c&&r<=x&&o<=x)return{width:r,height:o};let b=r,w=o;for(let T=1;T<=r;T++){const L=Math.ceil(r/T);if(L>x)continue;const U=Math.min(Math.floor(c/L),x);if(U<=0)break;const R=Math.ceil(o/U),S=Math.ceil(o/R);if(L*S<=c&&S<=x&&T*R<b*w&&(b=T,w=R),R===1)break}return{width:Math.ceil(r/b),height:Math.ceil(o/w)}}async render(r,o){if(!r)throw new Error("render() requires a source parameter");const c=this.networkInputResolution((0,a.getSourceWidth)(r),(0,a.getSourceHeight)(r));this.initialized&&this.canvasResolution&&c.width===this.canvasResolution.width&&c.height===this.canvasResolution.height||this.setup(c),await this.renderer.render(r,o)}cleanupAll(){this.renderer&&(this.renderer.cleanup(),this.renderer=void 0),this.network&&(this.network.destroy(),this.network=void 0),this.context&&(this.context.cleanup(),this.context=void 0),this.initialized=!1}switchNetwork(r,o){const c=(0,d.networkArchitecture)(r);e.checkNetwork(this.gl,r,c),e.checkWeights(r,c,o),this.params=Object.assign(Object.assign({},this.params),{network_name:r,weights:o}),this.scale=d.NetworkScales[c],this.canvasResolution&&this.setup(this.canvasResolution)}setOutputResolution(r){this.params=Object.assign(Object.assign({},this.params),{outputResolution:r}),this.canvasResolution&&this.setup(this.canvasResolution)}setInputScale(r){this.params=Object.assign(Object.assign({},this.params),{inputScale:r}),this.cleanupAll()}setFlipY(r){this.params=Object.assign(Object.assign({},this.params),{flipY:r}),this.renderer&&this.renderer.setFlipY(r)}readPixels(){const r=this.gl,o=this.canvas.width,c=this.canvas.height;r.bindFramebuffer(r.FRAMEBUFFER,null);const x=new Uint8Array(o*c*4);return r.readPixels(0,0,o,c,r.RGBA,r.UNSIGNED_BYTE,x),x}async destroy(){this.cleanupAll()}}e.parseBinaryWeights=m.parseBinaryWeights,e.parseAnime4KWeights=m.parseAnime4KWeights,e.parseX4VWeights=m.parseX4VWeights,l.default=e})(),s=s.default,s})())})(dt)),dt.exports}var An=Cn();const Xe=Bt(An);let pt=null,ut=null,Lt=!1,ht=!1,Le=null,Ke=null,Ne=null;async function Fn(){if(pt&&ut)return{name:pt,weights:ut};if(Lt&&!ht)return null;const C=Xe.initWebGL();if(Lt=!0,!C)return ht=!1,null;let F=null,p="";if(Xe.supportsNetwork("websr/cnn-m",C)?(F="websr/cnn-m",p="/ImageUP/weights/cnn-m.bin"):Xe.supportsNetwork("websr/cnn-s",C)&&(F="websr/cnn-s",p="/ImageUP/weights/cnn-s.bin"),!F)return ht=!1,null;try{const f=await fetch(p);if(!f.ok)return null;const g=await f.arrayBuffer();return ut=Xe.parseBinaryWeights(g),pt=F,ht=!0,{name:F,weights:ut}}catch(f){return console.warn("[ImageUP] Failed to load WebSR neural weights:",f),null}}function Un(C,F,p,f){if(Ne&&Le&&Ke&&!Ke.isContextLost())return{canvas:Le,websr:Ne};Le=document.createElement("canvas"),Le.width=p*2,Le.height=f*2;const g=Xe.initWebGL(Le);return g?(Ke=g,Ne=new Xe({canvas:Le,gl:g,network_name:C,weights:F,resolution:{width:p,height:f}}),{canvas:Le,websr:Ne}):(Le=null,Ke=null,Ne=null,null)}async function Xt(C){const F=await Fn();if(!F)return null;const p=performance.now(),f=Un(F.name,F.weights,C.width,C.height);if(!f)return null;const g=await createImageBitmap(C);try{await f.websr.render(g);const s=f.canvas.width,l=f.canvas.height,n=document.createElement("canvas");return n.width=s,n.height=l,n.getContext("2d").drawImage(f.canvas,0,0),{canvas:n,networkName:F.name,durationMs:Math.max(1,Math.round(performance.now()-p))}}catch(s){return console.warn("[ImageUP] WebSR neural pass fell back to FSR:",s),await(Ne==null?void 0:Ne.destroy().catch(()=>{})),Ne=null,Ke=null,Le=null,null}finally{g.close()}}const et=[{id:"standard-pro",name:"Standard Pro",tagline:"True-to-life Smart HDR 5 dynamic range, crisp texture & natural skin tone",contrast:.14,blackAnchor:-.018,chromaBoost:.1,warmth:.004,detailBoost:.28,shadowRecovery:1,highlightRecovery:1},{id:"rich-contrast",name:"Rich Contrast",tagline:"Deeper anchored blacks, punchy depth & editorial flagship pop",contrast:.24,blackAnchor:-.042,chromaBoost:.15,warmth:.003,detailBoost:.34,shadowRecovery:.85,highlightRecovery:1.12},{id:"vibrant",name:"Vibrant",tagline:"Luminous daylight clarity, rich skies & clean neutral whites",contrast:.12,blackAnchor:-.008,chromaBoost:.22,warmth:-.002,detailBoost:.3,shadowRecovery:1.18,highlightRecovery:1.05},{id:"warm-golden",name:"Warm Golden",tagline:"Golden-hour warmth, flattering skin undertones & creamy highlight roll-off",contrast:.15,blackAnchor:-.02,chromaBoost:.12,warmth:.016,detailBoost:.26,shadowRecovery:1.05,highlightRecovery:1.08}];function Dn(C){return et.find(F=>F.id===C)??et[0]}const $e=`#version 300 es
precision highp float;
const vec2 POS[3] = vec2[](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`,Ln=`#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uTexelSize;
uniform float uLumaDenoise;
uniform float uChromaDenoise;
in vec2 vUv;
out vec4 fragColor;

vec3 rgbToYcbcr(vec3 c) {
  float y  =  0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
  float cb = -0.168736 * c.r - 0.331264 * c.g + 0.5 * c.b;
  float cr =  0.5 * c.r - 0.418688 * c.g - 0.081312 * c.b;
  return vec3(y, cb, cr);
}

vec3 ycbcrToRgb(vec3 ycc) {
  float r = ycc.x + 1.402 * ycc.z;
  float g = ycc.x - 0.344136 * ycc.y - 0.714136 * ycc.z;
  float b = ycc.x + 1.772 * ycc.y;
  return clamp(vec3(r, g, b), 0.0, 1.0);
}

void main() {
  vec4 center = texture(uTex, vUv);
  if (uLumaDenoise <= 0.005 && uChromaDenoise <= 0.005) {
    fragColor = center;
    return;
  }

  vec3 cYcc = rgbToYcbcr(center.rgb);
  float lum[49];
  vec2 cbcr[25];

  for (int oy = -3; oy <= 3; oy++) {
    int gy = oy + 3;
    for (int ox = -3; ox <= 3; ox++) {
      int gx = ox + 3;
      vec3 rgb = (ox == 0 && oy == 0)
        ? center.rgb
        : texture(uTex, vUv + vec2(float(ox), float(oy)) * uTexelSize).rgb;
      lum[gy * 7 + gx] = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
      if (ox >= -2 && ox <= 2 && oy >= -2 && oy <= 2) {
        cbcr[(oy + 2) * 5 + (ox + 2)] = vec2(
          -0.168736 * rgb.r - 0.331264 * rgb.g + 0.5 * rgb.b,
           0.5 * rgb.r - 0.418688 * rgb.g - 0.081312 * rgb.b
        );
      }
    }
  }

  float cp0 = lum[16], cp1 = lum[17], cp2 = lum[18];
  float cp3 = lum[23], cp4 = lum[24], cp5 = lum[25];
  float cp6 = lum[30], cp7 = lum[31], cp8 = lum[32];

  // Boost shadow denoising gently so lifted shadows stay glass-clean
  float shadowNoiseBoost = mix(1.45, 0.85, smoothstep(0.08, 0.45, cYcc.x));
  float hY = mix(0.012, 0.048, clamp(uLumaDenoise * shadowNoiseBoost, 0.0, 1.0));
  float invHSq = 1.0 / (hY * hY);
  float sigmaC = mix(0.045, 0.17, clamp(uChromaDenoise * shadowNoiseBoost, 0.0, 1.0));
  float invTwoSigCSq = 0.5 / (sigmaC * sigmaC);

  float ySum = cYcc.x * 0.55;
  float yWSum = 0.55;
  vec2 cSum = cYcc.yz * 0.40;
  float cWSum = 0.40;

  for (int sy = -2; sy <= 2; sy++) {
    int gy = sy + 3;
    for (int sx = -2; sx <= 2; sx++) {
      if (sx == 0 && sy == 0) continue;
      int base = gy * 7 + (sx + 3);
      float d0 = lum[base - 8] - cp0;
      float d1 = lum[base - 7] - cp1;
      float d2 = lum[base - 6] - cp2;
      float d3 = lum[base - 1] - cp3;
      float d4 = lum[base    ] - cp4;
      float d5 = lum[base + 1] - cp5;
      float d6 = lum[base + 6] - cp6;
      float d7 = lum[base + 7] - cp7;
      float d8 = lum[base + 8] - cp8;

      float patchDistSq =
        (d4 * d4) * 0.24 +
        (d1 * d1 + d3 * d3 + d5 * d5 + d7 * d7) * 0.12 +
        (d0 * d0 + d2 * d2 + d6 * d6 + d8 * d8) * 0.07;

      float spatialW = exp(-float(sx * sx + sy * sy) * 0.12);
      float wY = spatialW * exp(-patchDistSq * invHSq);
      ySum += lum[base] * wY;
      yWSum += wY;

      vec2 qC = cbcr[(sy + 2) * 5 + (sx + 2)];
      vec2 dC = qC - cYcc.yz;
      float wC = spatialW * exp(-patchDistSq * (invHSq * 0.35) - dot(dC, dC) * invTwoSigCSq);
      cSum += qC * wC;
      cWSum += wC;
    }
  }

  vec3 cleanYcc = vec3(
    mix(cYcc.x, ySum / yWSum, smoothstep(0.0, 0.20, uLumaDenoise)),
    mix(cYcc.yz, cSum / cWSum, smoothstep(0.0, 0.18, uChromaDenoise))
  );
  fragColor = vec4(ycbcrToRgb(cleanYcc), center.a);
}
`,Mn=`#version 300 es
precision highp float;
uniform sampler2D uTex;
in vec2 vUv;
out vec4 fragColor;

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}

void main() {
  vec3 lin = srgbToLinear(texture(uTex, vUv).rgb);
  float I = dot(lin, vec3(0.2126, 0.7152, 0.0722));
  fragColor = vec4(I, I * I, 0.0, 1.0);
}
`,Bn=`#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uDirStep;
in vec2 vUv;
out vec4 fragColor;

void main() {
  vec4 acc = texture(uTex, vUv);
  for (int i = 1; i <= 6; i++) {
    vec2 off = uDirStep * float(i);
    acc += texture(uTex, vUv + off) + texture(uTex, vUv - off);
  }
  fragColor = acc / 13.0;
}
`,In=`#version 300 es
precision highp float;
uniform sampler2D uMoments;
uniform float uEps;
in vec2 vUv;
out vec4 fragColor;

void main() {
  vec2 m = texture(uMoments, vUv).rg;
  float meanI = m.r;
  float varI = max(0.0, m.g - meanI * meanI);
  float a = varI / (varI + uEps);
  float b = meanI * (1.0 - a);
  fragColor = vec4(a, b, 0.0, 1.0);
}
`,Nn=`#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform sampler2D uGuidedAB;
uniform vec2 uTexelSize;

uniform float uStrength;
uniform float uEvShort;
uniform float uEvMid;
uniform float uEvLong;
uniform float uDetailBoost;
uniform float uShadowRecovery;
uniform float uHighlightRecovery;

uniform int uFaceCount;
uniform vec4 uFaceBoxes[6];   // (cx, cy_uv, rx, ry) normalized [0..1]
uniform float uFaceLifts[6];  // per-face EV lift [0..0.85]

in vec2 vUv;
out vec4 fragColor;

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}

vec3 linearToSrgb(vec3 c) {
  vec3 v = max(c, vec3(0.0));
  return mix(v * 12.92, 1.055 * pow(v, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, v));
}

float linToPerceptual(float y) {
  return pow(clamp(y, 0.0, 1.0), 1.0 / 2.2);
}

float srgbLuma(vec2 uv) {
  vec3 c = texture(uTex, uv).rgb;
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

float sobelGradient(vec2 uv, vec2 ts) {
  float nw = srgbLuma(uv + vec2(-ts.x, -ts.y));
  float n  = srgbLuma(uv + vec2( 0.0,  -ts.y));
  float ne = srgbLuma(uv + vec2( ts.x, -ts.y));
  float w  = srgbLuma(uv + vec2(-ts.x,  0.0));
  float e  = srgbLuma(uv + vec2( ts.x,  0.0));
  float sw = srgbLuma(uv + vec2(-ts.x,  ts.y));
  float s  = srgbLuma(uv + vec2( 0.0,   ts.y));
  float se = srgbLuma(uv + vec2( ts.x,  ts.y));
  float gx = (ne + 2.0 * e + se) - (nw + 2.0 * w + sw);
  float gy = (sw + 2.0 * s + se) - (nw + 2.0 * n + ne);
  return length(vec2(gx, gy)) * 0.25;
}

// Smooth skin probability estimator (protects cheeks from over-sharpening while allowing eye/lip detail)
float skinProbability(vec3 srgb) {
  float r = srgb.r, g = srgb.g, b = srgb.b;
  float rg = smoothstep(0.02, 0.10, r - g);
  float gb = smoothstep(-0.02, 0.06, g - b);
  float notDark = smoothstep(0.12, 0.28, r);
  float notBlown = 1.0 - smoothstep(0.90, 0.99, min(r, min(g, b)));
  float sat = (max(r, max(g, b)) - min(r, min(g, b))) / max(max(r, max(g, b)), 1e-4);
  float skinSat = smoothstep(0.08, 0.20, sat) * (1.0 - smoothstep(0.58, 0.80, sat));
  return rg * gb * notDark * notBlown * skinSat;
}

void main() {
  vec4 src = texture(uTex, vUv);
  vec3 lin = srgbToLinear(src.rgb);
  float lum = max(dot(lin, vec3(0.2126, 0.7152, 0.0722)), 1e-4);

  // Edge-preserving guided illumination base (zero halo around sharp boundaries!)
  vec2 ab = texture(uGuidedAB, vUv).rg;
  float base = clamp(ab.r * lum + ab.g, 1e-4, 1.0);
  float detailRatio = clamp(lum / base, 0.25, 4.0);

  // Synthesize 3 virtual linear exposure brackets on base illumination
  float bShort = base * exp2(uEvShort);
  float bMid   = base * exp2(uEvMid);
  // Protect deepest blacks slightly while opening shadows cleanly
  float toeProtect = smoothstep(0.002, 0.022, base);
  float bLong  = base * exp2(uEvLong * mix(0.45, 1.0, toeProtect));

  // Soft shoulder roll-off on short & mid brackets so bright skies retain cloud texture
  bShort = bShort / (1.0 + 0.16 * bShort);
  bMid   = bMid   / (1.0 + 0.10 * bMid);
  bLong  = bLong  / (1.0 + 0.22 * bLong);

  // Mertens Gaussian well-exposedness weights evaluated in perceptual space (sigma = 0.23)
  float pShort = linToPerceptual(bShort);
  float pMid   = linToPerceptual(bMid);
  float pLong  = linToPerceptual(bLong);

  const float invTwoSigSq = 1.0 / (2.0 * 0.23 * 0.23);
  float wShort = exp(-pow(pShort - 0.50, 2.0) * invTwoSigSq) * (0.65 + 0.55 * smoothstep(0.42, 0.88, pMid) * uHighlightRecovery);
  float wMid   = exp(-pow(pMid   - 0.50, 2.0) * invTwoSigSq) * 1.15;
  float wLong  = exp(-pow(pLong  - 0.52, 2.0) * invTwoSigSq) * (0.55 + 0.75 * (1.0 - smoothstep(0.15, 0.58, pMid)) * uShadowRecovery);

  float wSum = max(wShort + wMid + wLong, 1e-4);
  float fusedBase = (bShort * wShort + bMid * wMid + bLong * wLong) / wSum;

  // Semantic Face-Priority Metering (Smart HDR 5 backlit portrait relighting)
  float faceMask = 0.0;
  float faceLiftEV = 0.0;
  for (int i = 0; i < 6; i++) {
    if (i >= uFaceCount) break;
    vec4 fb = uFaceBoxes[i];
    vec2 d = (vUv - fb.xy) / max(fb.zw, vec2(0.01));
    float d2 = dot(d, d);
    // Smooth wide Gaussian ellipse across face + subtle jaw/neck feather
    float m = exp(-0.5 * d2 * 1.45) * smoothstep(2.6, 0.4, d2);
    faceMask = max(faceMask, m);
    faceLiftEV = max(faceLiftEV, uFaceLifts[i] * m);
  }

  if (faceLiftEV > 0.001) {
    // Highlight-safe face fill: opens shadowed eyes/cheeks without ever blowing out forehead speculars
    float hiGuard = 1.0 - smoothstep(0.54, 0.90, linToPerceptual(fusedBase));
    fusedBase *= exp2(faceLiftEV * hiGuard);
  }

  // Blend original base vs Smart HDR fused base
  float targetBase = mix(base, fusedBase, uStrength);

  // Photonic Engine Multi-Scale Detail Enhancement (edge-gated & skin-protected)
  float grad = sobelGradient(vUv, uTexelSize);
  float edgeGate = smoothstep(0.014, 0.060, grad);
  float skin = max(skinProbability(src.rgb), faceMask * 0.72);
  // Allow crisp eyelashes/eyebrows/lips (high gradient) while keeping cheek skin velvety
  float skinDetailAtten = mix(1.0, mix(0.28, 0.78, smoothstep(0.06, 0.16, grad)), skin);
  float detailPower = 1.0 + uDetailBoost * uStrength * edgeGate * skinDetailAtten;
  float enhancedDetail = pow(detailRatio, detailPower);

  float targetLum = targetBase * enhancedDetail;
  float lumScale = targetLum / lum;

  // Preserve authentic color saturation when lifting shadows or pulling down highlights
  // (Schlick/Mantiuk chroma compensation in linear light)
  float chromaComp = mix(1.0, 0.88, smoothstep(1.0, 2.4, lumScale));
  vec3 ratioColor = lin / lum;
  vec3 compensated = mix(vec3(1.0), ratioColor, chromaComp);
  vec3 outLin = max(compensated * targetLum, vec3(0.0));

  // Output sRGB (clamped cleanly to [0,1] after soft linear shoulder)
  outLin = outLin / (1.0 + max(vec3(0.0), outLin - vec3(0.92)) * 0.45);
  fragColor = vec4(clamp(linearToSrgb(outLin), 0.0, 1.0), src.a);
}
`,zn=`#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uTexelSize;

uniform float uStrength;
uniform float uWbTemp;
uniform float uWbTint;
uniform float uContrast;
uniform float uBlackAnchor;
uniform float uChromaBoost;
uniform float uWarmth;
uniform float uAcutance;

in vec2 vUv;
out vec4 fragColor;

vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}

vec3 linearToSrgb(vec3 c) {
  vec3 v = max(c, vec3(0.0));
  return mix(v * 12.92, 1.055 * pow(v, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, v));
}

// Björn Ottosson OKLab (2020): perceptually uniform, zero hue shift in skies & skin tones
vec3 linearSrgbToOklab(vec3 c) {
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;

  float l_ = pow(max(l, 0.0), 1.0 / 3.0);
  float m_ = pow(max(m, 0.0), 1.0 / 3.0);
  float s_ = pow(max(s, 0.0), 1.0 / 3.0);

  return vec3(
    0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
    1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
    0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_
  );
}

vec3 oklabToLinearSrgb(vec3 lab) {
  float l_ = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m_ = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s_ = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;

  float l = l_ * l_ * l_;
  float m = m_ * m_ * m_;
  float s = s_ * s_ * s_;

  return vec3(
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

float getLuma(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

float sobelEdge(vec2 uv, vec2 ts) {
  float nw = getLuma(texture(uTex, uv + vec2(-ts.x, -ts.y)).rgb);
  float n  = getLuma(texture(uTex, uv + vec2( 0.0,  -ts.y)).rgb);
  float ne = getLuma(texture(uTex, uv + vec2( ts.x, -ts.y)).rgb);
  float w  = getLuma(texture(uTex, uv + vec2(-ts.x,  0.0)).rgb);
  float e  = getLuma(texture(uTex, uv + vec2( ts.x,  0.0)).rgb);
  float sw = getLuma(texture(uTex, uv + vec2(-ts.x,  ts.y)).rgb);
  float s  = getLuma(texture(uTex, uv + vec2( 0.0,   ts.y)).rgb);
  float se = getLuma(texture(uTex, uv + vec2( ts.x,  ts.y)).rgb);
  float gx = (ne + 2.0 * e + se) - (nw + 2.0 * w + sw);
  float gy = (sw + 2.0 * s + se) - (nw + 2.0 * n + ne);
  return length(vec2(gx, gy)) * 0.25;
}

vec3 applyPhotonicRCAS(vec3 center, vec2 uv, vec2 ts, float amount) {
  if (amount <= 0.005) return center;
  float edge = sobelEdge(uv, ts);
  float edgeMask = smoothstep(0.018, 0.072, edge);
  if (edgeMask <= 0.001) return center;

  // Skin-aware RCAS damping so cheeks stay smooth while eyes/hair/text get flagship bite
  float isSkin = (center.r > center.g && center.g > center.b) ? 0.52 : 1.0;

  vec3 n = texture(uTex, uv + vec2( 0.0, -ts.y)).rgb;
  vec3 s = texture(uTex, uv + vec2( 0.0,  ts.y)).rgb;
  vec3 w = texture(uTex, uv + vec2(-ts.x,  0.0)).rgb;
  vec3 e = texture(uTex, uv + vec2( ts.x,  0.0)).rgb;

  vec3 minRGB = min(min(n, s), min(w, e));
  vec3 maxRGB = max(max(n, s), max(w, e));
  vec3 minAll = min(minRGB, center);
  vec3 maxAll = max(maxRGB, center);

  vec3 hitMin = minAll / max(4.0 * maxRGB, vec3(1e-4));
  vec3 hitMax = (1.0 - maxAll) / max(4.0 * minRGB - 4.0, vec3(-1e-4));
  vec3 lobeRGB = max(-hitMin, hitMax);
  float lobe = max(-0.20, min(max(lobeRGB.r, max(lobeRGB.g, lobeRGB.b)), 0.0)) * amount * edgeMask * isSkin;

  float rcpL = 1.0 / (4.0 * lobe + 1.0);
  return clamp((lobe * (n + s + w + e) + center) * rcpL, 0.0, 1.0);
}

void main() {
  vec4 raw = texture(uTex, vUv);
  // Subtle Photonic Engine micro-acutance at final output resolution
  vec3 rgb = applyPhotonicRCAS(raw.rgb, vUv, uTexelSize, uAcutance * uStrength);

  // Convert to linear light for physically accurate white balance & OKLab grading
  vec3 lin = srgbToLinear(rgb);

  // Adaptive neutral white balance (tames older iPhone indoor yellow/green cast)
  float temp = uWbTemp * 0.14 * uStrength;
  float tint = uWbTint * 0.10 * uStrength;
  vec3 wb = vec3(1.0 + temp + tint * 0.30, 1.0 - tint * 0.65, 1.0 - temp + tint * 0.30);
  lin = max(lin * wb, vec3(0.0));

  // Perceptual OKLab color science
  vec3 lab = linearSrgbToOklab(lin);

  // 1. Filmic S-curve + anchored OLED blacks in perceptual lightness L
  float L = clamp(lab.x, 0.0, 1.0);
  float sCurve = L + uContrast * uStrength * sin(L * 6.2831853) * -0.055;
  // Gentle shadow anchor (creates rich flagship depth without crushing near-blacks)
  float shadowZone = pow(1.0 - L, 2.4);
  sCurve += uBlackAnchor * uStrength * shadowZone * smoothstep(0.015, 0.16, L);
  // Soft highlight shoulder roll-off
  float hiZone = smoothstep(0.76, 1.0, sCurve);
  lab.x = clamp(mix(sCurve, 0.76 + (sCurve - 0.76) * 0.90, hiZone * 0.55), 0.0, 1.0);

  // 2. Perceptual skin-aware chroma boost + style warmth
  float chroma = length(lab.yz);
  // Skin hues sit near OKLab +a, +b (angle ~0.45..1.15 rad)
  float angle = atan(lab.z, lab.y);
  float skinHue = smoothstep(0.25, 0.55, angle) * (1.0 - smoothstep(1.05, 1.40, angle));
  float skinChromaDamp = mix(1.0, 0.52, skinHue * smoothstep(0.02, 0.08, chroma));
  // Vibrance-style boost (lifts muted tones more than already-vivid reds/blues)
  float mutedWeight = 1.0 - smoothstep(0.10, 0.24, chroma);
  float cMult = 1.0 + uChromaBoost * uStrength * skinChromaDamp * (0.45 + 0.55 * mutedWeight);

  // AgX-style specular highlight roll-off: slightly desaturates extreme near-white highlights
  float specDesat = 1.0 - smoothstep(0.84, 0.99, lab.x) * 0.36;
  lab.yz *= cMult * specDesat;

  // Apply Photographic Style warmth cleanly in midtones/highlights
  float midMask = 4.0 * lab.x * (1.0 - lab.x);
  lab.y += uWarmth * 0.42 * uStrength * midMask;
  lab.z += uWarmth * 1.00 * uStrength * midMask;

  vec3 outLin = clamp(oklabToLinearSrgb(lab), 0.0, 1.0);
  vec3 outSrgb = clamp(linearToSrgb(outLin), 0.0, 1.0);
  fragColor = vec4(outSrgb, raw.a);
}
`;function Ae(C,F,p){return Math.max(F,Math.min(p,C))}function Pn(C,F,p){const g=Math.min(1,480/Math.max(C.width,C.height,1)),s=Math.max(1,Math.round(C.width*g)),l=Math.max(1,Math.round(C.height*g)),n=document.createElement("canvas");n.width=s,n.height=l;const u=n.getContext("2d",{willReadFrequently:!0});u.drawImage(C,0,0,s,l);const d=u.getImageData(0,0,s,l),a=$t(d),m=d.data,t=a.metrics.meanLuma,e=a.metrics.dynamicRange,i=Ae((124-t)/145,-.32,.42),r=Ae(-.78-Math.max(0,(t-120)/160)*.45,-1.25,-.65),o=Ae(1.05+Math.max(0,(145-t)/140)*.55+(e<180?.12:0),.9,1.65),c=Ae(a.settings.temperature/100,-.24,.24),x=Ae(a.settings.tint/100,-.14,.14),b=[];if(p&&F.length>0){const w=Math.max(1,C.width),T=Math.max(1,C.height),L=[...F].sort((U,R)=>R.bbox[2]*R.bbox[3]*R.score-U.bbox[2]*U.bbox[3]*U.score).slice(0,6);for(const U of L){const[R,S,M,W]=U.bbox,k=Ae(Math.floor(R*g),0,s-1),A=Ae(Math.floor(S*g),0,l-1),v=Ae(Math.ceil((R+M)*g),k+1,s),z=Ae(Math.ceil((S+W)*g),A+1,l);let ee=0,G=0;for(let Y=A;Y<z;Y++)for(let oe=k;oe<v;oe++){const ve=(Y*s+oe)*4,se=(.2126*m[ve]+.7152*m[ve+1]+.0722*m[ve+2])/255;ee+=se,G++}const ae=G>0?ee/G:.5,X=Math.max(0,.53-ae),V=Ae(X*2.15,0,.85),I=(R+M*.5)/w,B=1-(S+W*.5)/T,te=Ae(M*.68/w,.015,.48),J=Ae(W*.76/T,.015,.48);b.push({cx:I,cy:B,rx:te,ry:J,liftEV:V})}}return{noiseLevel:a.metrics.noiseLevel,evMid:i,evLong:o,evShort:r,wbTemp:c,wbTint:x,meteredFaces:b}}class On{constructor(){ke(this,"canvas");ke(this,"gl");ke(this,"hasHalfFloatFbo");ke(this,"progDenoise");ke(this,"progMoments");ke(this,"progBox1D");ke(this,"progGuidedAB");ke(this,"progHdrFusion");ke(this,"progFinish");ke(this,"vao");ke(this,"uniformCache",new Map);this.canvas=document.createElement("canvas");const F=this.canvas.getContext("webgl2",{alpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!0,premultipliedAlpha:!1,powerPreference:"high-performance"});if(!F)throw new Error("WebGL2 unavailable");this.gl=F,this.hasHalfFloatFbo=!!(F.getExtension("EXT_color_buffer_half_float")||F.getExtension("EXT_color_buffer_float")),this.progDenoise=this.createProgram($e,Ln),this.progMoments=this.createProgram($e,Mn),this.progBox1D=this.createProgram($e,Bn),this.progGuidedAB=this.createProgram($e,In),this.progHdrFusion=this.createProgram($e,Nn),this.progFinish=this.createProgram($e,zn);const p=F.createVertexArray();if(!p)throw new Error("Failed to create VAO");this.vao=p}getUniform(F,p){let f=this.uniformCache.get(F);return f||(f=new Map,this.uniformCache.set(F,f)),f.has(p)||f.set(p,this.gl.getUniformLocation(F,p)),f.get(p)??null}compileShader(F,p){const f=this.gl,g=f.createShader(F);if(f.shaderSource(g,p),f.compileShader(g),!f.getShaderParameter(g,f.COMPILE_STATUS)){const s=f.getShaderInfoLog(g)||"Flagship shader compile error";throw f.deleteShader(g),new Error(s)}return g}createProgram(F,p){const f=this.gl,g=this.compileShader(f.VERTEX_SHADER,F),s=this.compileShader(f.FRAGMENT_SHADER,p),l=f.createProgram();if(f.attachShader(l,g),f.attachShader(l,s),f.linkProgram(l),f.deleteShader(g),f.deleteShader(s),!f.getProgramParameter(l,f.LINK_STATUS)){const n=f.getProgramInfoLog(l)||"Flagship shader link failed";throw f.deleteProgram(l),new Error(n)}return l}createTexture(F,p,f,g=!1){const s=this.gl,l=s.createTexture();return s.bindTexture(s.TEXTURE_2D,l),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),f?(s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,1),s.texImage2D(s.TEXTURE_2D,0,s.RGBA,s.RGBA,s.UNSIGNED_BYTE,f),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,0)):g&&this.hasHalfFloatFbo?s.texImage2D(s.TEXTURE_2D,0,s.RGBA16F,F,p,0,s.RGBA,s.HALF_FLOAT,null):s.texImage2D(s.TEXTURE_2D,0,s.RGBA,F,p,0,s.RGBA,s.UNSIGNED_BYTE,null),l}createFBO(F){const p=this.gl,f=p.createFramebuffer();return p.bindFramebuffer(p.FRAMEBUFFER,f),p.framebufferTexture2D(p.FRAMEBUFFER,p.COLOR_ATTACHMENT0,p.TEXTURE_2D,F,0),f}runSeparableBoxBlur(F,p,f,g,s,l){const n=this.gl;n.useProgram(this.progBox1D),n.viewport(0,0,p,f),n.uniform1i(this.getUniform(this.progBox1D,"uTex"),0),n.bindFramebuffer(n.FRAMEBUFFER,g),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,F),n.uniform2f(this.getUniform(this.progBox1D,"uDirStep"),1/p,0),n.drawArrays(n.TRIANGLES,0,3),n.bindFramebuffer(n.FRAMEBUFFER,l),n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,s),n.uniform2f(this.getUniform(this.progBox1D,"uDirStep"),0,1/f),n.drawArrays(n.TRIANGLES,0,3)}runSmartHDRCore(F,p,f,g){const s=this.gl,l=F.width,n=F.height,u=[],d=[];try{const a=this.createTexture(l,n,F);u.push(a),s.bindVertexArray(this.vao);const m=this.createTexture(l,n),t=this.createFBO(m);u.push(m),d.push(t);const e=Ae(.1+f.noiseLevel*.58,.08,.68),i=Ae(.32+f.noiseLevel*.55,.3,.88);s.bindFramebuffer(s.FRAMEBUFFER,t),s.viewport(0,0,l,n),s.useProgram(this.progDenoise),s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,a),s.uniform1i(this.getUniform(this.progDenoise,"uTex"),0),s.uniform2f(this.getUniform(this.progDenoise,"uTexelSize"),1/l,1/n),s.uniform1f(this.getUniform(this.progDenoise,"uLumaDenoise"),e),s.uniform1f(this.getUniform(this.progDenoise,"uChromaDenoise"),i),s.drawArrays(s.TRIANGLES,0,3);const r=Math.min(1,320/Math.max(l,n,1)),o=Math.max(16,Math.round(l*r)),c=Math.max(16,Math.round(n*r)),x=this.createTexture(o,c,void 0,!0),b=this.createTexture(o,c,void 0,!0),w=this.createTexture(o,c,void 0,!0),T=this.createTexture(o,c,void 0,!0),L=this.createTexture(o,c,void 0,!0);u.push(x,b,w,T,L);const U=this.createFBO(x),R=this.createFBO(b),S=this.createFBO(w),M=this.createFBO(T),W=this.createFBO(L);d.push(U,R,S,M,W),s.bindFramebuffer(s.FRAMEBUFFER,U),s.viewport(0,0,o,c),s.useProgram(this.progMoments),s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,m),s.uniform1i(this.getUniform(this.progMoments,"uTex"),0),s.drawArrays(s.TRIANGLES,0,3),this.runSeparableBoxBlur(x,o,c,R,b,S),s.bindFramebuffer(s.FRAMEBUFFER,M),s.viewport(0,0,o,c),s.useProgram(this.progGuidedAB),s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,w),s.uniform1i(this.getUniform(this.progGuidedAB,"uMoments"),0),s.uniform1f(this.getUniform(this.progGuidedAB,"uEps"),.0065),s.drawArrays(s.TRIANGLES,0,3),this.runSeparableBoxBlur(T,o,c,R,b,W),(this.canvas.width!==l||this.canvas.height!==n)&&(this.canvas.width=l,this.canvas.height=n),s.bindFramebuffer(s.FRAMEBUFFER,null),s.viewport(0,0,l,n),s.useProgram(this.progHdrFusion),s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,m),s.uniform1i(this.getUniform(this.progHdrFusion,"uTex"),0),s.activeTexture(s.TEXTURE1),s.bindTexture(s.TEXTURE_2D,L),s.uniform1i(this.getUniform(this.progHdrFusion,"uGuidedAB"),1),s.uniform2f(this.getUniform(this.progHdrFusion,"uTexelSize"),1/l,1/n),s.uniform1f(this.getUniform(this.progHdrFusion,"uStrength"),g),s.uniform1f(this.getUniform(this.progHdrFusion,"uEvShort"),f.evShort),s.uniform1f(this.getUniform(this.progHdrFusion,"uEvMid"),f.evMid),s.uniform1f(this.getUniform(this.progHdrFusion,"uEvLong"),f.evLong),s.uniform1f(this.getUniform(this.progHdrFusion,"uDetailBoost"),p.detailBoost),s.uniform1f(this.getUniform(this.progHdrFusion,"uShadowRecovery"),p.shadowRecovery),s.uniform1f(this.getUniform(this.progHdrFusion,"uHighlightRecovery"),p.highlightRecovery);const k=Math.min(6,f.meteredFaces.length),A=new Float32Array(24),v=new Float32Array(6);for(let ee=0;ee<k;ee++){const G=f.meteredFaces[ee];A[ee*4]=G.cx,A[ee*4+1]=G.cy,A[ee*4+2]=G.rx,A[ee*4+3]=G.ry,v[ee]=G.liftEV}s.uniform1i(this.getUniform(this.progHdrFusion,"uFaceCount"),k),s.uniform4fv(this.getUniform(this.progHdrFusion,"uFaceBoxes[0]")??this.getUniform(this.progHdrFusion,"uFaceBoxes"),A),s.uniform1fv(this.getUniform(this.progHdrFusion,"uFaceLifts[0]")??this.getUniform(this.progHdrFusion,"uFaceLifts"),v),s.drawArrays(s.TRIANGLES,0,3);const z=document.createElement("canvas");return z.width=l,z.height=n,z.getContext("2d").drawImage(this.canvas,0,0),z}finally{for(const a of d)s.deleteFramebuffer(a);for(const a of u)s.deleteTexture(a)}}runPhotographicFinish(F,p,f,g,s){const l=this.gl,n=F.width,u=F.height,d=[];try{const a=this.createTexture(n,u,F);d.push(a),l.bindVertexArray(this.vao),(this.canvas.width!==n||this.canvas.height!==u)&&(this.canvas.width=n,this.canvas.height=u),l.bindFramebuffer(l.FRAMEBUFFER,null),l.viewport(0,0,n,u),l.useProgram(this.progFinish),l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,a),l.uniform1i(this.getUniform(this.progFinish,"uTex"),0),l.uniform2f(this.getUniform(this.progFinish,"uTexelSize"),1/n,1/u),l.uniform1f(this.getUniform(this.progFinish,"uStrength"),g),l.uniform1f(this.getUniform(this.progFinish,"uWbTemp"),f.wbTemp),l.uniform1f(this.getUniform(this.progFinish,"uWbTint"),f.wbTint),l.uniform1f(this.getUniform(this.progFinish,"uContrast"),p.contrast),l.uniform1f(this.getUniform(this.progFinish,"uBlackAnchor"),p.blackAnchor),l.uniform1f(this.getUniform(this.progFinish,"uChromaBoost"),p.chromaBoost),l.uniform1f(this.getUniform(this.progFinish,"uWarmth"),p.warmth),l.uniform1f(this.getUniform(this.progFinish,"uAcutance"),s?.62:.48),l.drawArrays(l.TRIANGLES,0,3);const m=document.createElement("canvas");return m.width=n,m.height=u,m.getContext("2d").drawImage(this.canvas,0,0),m}finally{for(const a of d)l.deleteTexture(a)}}}let gt=null;function jn(){return gt||(gt=new On),gt}async function Wn(C,F){const p=performance.now(),{style:f,strength:g=.85,faceRelight:s=!0,upscale24MP:l=!0,cachedFaces:n,signal:u,onStatus:d}=F;if(u!=null&&u.aborted)throw new DOMException("Cancelled","AbortError");const a=Dn(f);let m=[];if(s&&(n?m=n:(d==null||d("Metering faces & scene lighting…"),m=await yn(C,u).catch(w=>{if(w instanceof DOMException&&w.name==="AbortError")throw w;return[]}))),u!=null&&u.aborted)throw new DOMException("Cancelled","AbortError");const t=Pn(C,m,s),e=jn();d==null||d("Running Guided Smart HDR fusion…");const i=e.runSmartHDRCore(C,a,t,g);let r=i,o=!1;if(l&&Math.max(C.width,C.height)<=2200){d==null||d("Upscaling to 24MP+ Neural Clarity…");const w=await Xt(i);if(u!=null&&u.aborted)throw new DOMException("Cancelled","AbortError");w&&(r=w.canvas,o=!0)}d==null||d(`Grading ${a.name} color science…`);const c=e.runPhotographicFinish(r,a,t,g,o),x=t.meteredFaces.filter(w=>w.liftEV>.04).length,b=Math.max(1,Math.round(performance.now()-p));return{canvas:c,width:c.width,height:c.height,facesLit:x,detectedFaces:m,durationMs:b,upscaled:o}}function Gn(C){const p=Math.max(56,Math.min(92,Math.round(112*C.height/C.width))),f=document.createElement("canvas");f.width=112,f.height=p;const g=f.getContext("2d");return g?(g.drawImage(C,0,0,112,p),f.toDataURL("image/jpeg",.8)):""}function $n(C){const p=Math.min(1,480/Math.max(C.width,C.height)),f=Math.max(1,Math.round(C.width*p)),g=Math.max(1,Math.round(C.height*p)),s=document.createElement("canvas");s.width=f,s.height=g;const l=s.getContext("2d",{willReadFrequently:!0});return l.drawImage(C,0,0,f,g),$t(l.getImageData(0,0,f,g))}function Xn(C){return new Promise((F,p)=>{const f=URL.createObjectURL(C),g=new Image;g.onload=()=>{const s=document.createElement("canvas");s.width=g.naturalWidth,s.height=g.naturalHeight;const l=s.getContext("2d");l?(l.drawImage(g,0,0),URL.revokeObjectURL(f),F({canvas:s,name:C.name})):(URL.revokeObjectURL(f),p(new Error("Canvas context unavailable")))},g.onerror=()=>{URL.revokeObjectURL(f),p(new Error(`Could not open ${C.name}`))},g.src=f})}function Mt(C,F){return new Promise((p,f)=>{C.toBlob(g=>{g?p(g):f(new Error("Failed to encode image."))},F,F==="image/png"?void 0:.94)})}async function vt(C,F,p){const f=new Array(C.length);let g=0;const s=Math.min(Math.max(1,F),C.length);return await Promise.all(Array.from({length:s},async()=>{for(;;){const l=g++;if(l>=C.length)break;f[l]=await p(C[l],l)}})),f}const Hn=()=>{const[C,F]=K.useState(()=>{try{return localStorage.getItem("imageup-theme")==="light"?"light":"dark"}catch{return"dark"}}),[p,f]=K.useState("enhance"),[g,s]=K.useState("single"),[l,n]=K.useState([]),[u,d]=K.useState(null),[a,m]=K.useState("standard-pro"),[t,e]=K.useState(.85),[i,r]=K.useState(!0),[o,c]=K.useState(!0);K.useEffect(()=>{document.documentElement.dataset.theme=C;try{localStorage.setItem("imageup-theme",C)}catch{}},[C]);const[x,b]=K.useState(!1),[w,T]=K.useState(null),[L,U]=K.useState(null),[R,S]=K.useState(null),[M,W]=K.useState(!1),[k,A]=K.useState(!1),[v,z]=K.useState(!1),[ee,G]=K.useState({replicateConfigured:!1,falConfigured:!1}),[ae,X]=K.useState(0),[V,I]=K.useState("auto"),[B,te]=K.useState("replicate"),[J,Y]=K.useState("topaz-pro"),[oe,ve]=K.useState(2),[se,he]=K.useState(.75),[we,ye]=K.useState("citrus-hd"),[Re,Ce]=K.useState("image/jpeg"),h=K.useRef(null),j=K.useRef(null),P=K.useRef(null);K.useEffect(()=>{on().then(O=>{G(O),!O.replicateConfigured&&O.falConfigured&&te("fal")})},[]);const E=K.useMemo(()=>l.find(O=>O.id===u)??l[0]??null,[l,u]),_=p==="flagship",D=K.useCallback(O=>_?O.flagshipCanvas:O.enhancedCanvas,[_]),$=K.useCallback(O=>_?O.flagshipStatus:O.status,[_]),H=K.useCallback(O=>_?O.flagshipMeta:O.meta,[_]),N=g==="batch"||l.length>1,Z=K.useMemo(()=>l.filter(O=>$(O)==="done"&&D(O)).length,[l,$,D]),re=K.useMemo(()=>l.filter(O=>$(O)!=="done"||!D(O)).length,[l,$,D]),q=!!(ae>=0&&((B==="replicate"?ee.replicateConfigured:ee.falConfigured)||Je(B))),ne=V==="cloud"||V==="auto"&&q;K.useEffect(()=>{l.length>0&&!ne&&(V==="auto"||V==="ai")&&wn()},[l.length,ne,V]);const _e=O=>O.map((Q,ie)=>({id:`${Date.now()}-${ie}-${Math.random().toString(36).slice(2,7)}`,name:Q.name,sourceCanvas:Q.canvas,thumbUrl:Gn(Q.canvas),enhancedCanvas:null,status:"pending",meta:null,error:null,flagshipCanvas:null,flagshipStatus:"pending",flagshipMeta:null,flagshipError:null,detectedFaces:null})),ce=K.useCallback((O,Q,ie=!1)=>{var pe;if(O.length===0)return;ie||((pe=P.current)==null||pe.abort(),P.current=null,b(!1),T(null)),U(null),S(null);const me=_e(O);s(ie||O.length>1?"batch":Q),ie?(n(ue=>[...ue,...me]),d(ue=>ue??me[0].id)):(n(me),d(me[0].id))},[]),Se=K.useCallback(async(O,Q,ie=!1)=>{const pe=(await vt(O,4,async ue=>{try{return await Xn(ue)}catch{return null}})).filter(ue=>ue!==null);pe.length>0?ce(pe,Q,ie):U("Could not decode the selected image file(s).")},[ce]),Oe=K.useCallback(async O=>{try{const Q=await O.loadCanvas();ce([{canvas:Q,name:`${O.id}.jpg`}],"single",!1)}catch{U("Could not load sample photograph.")}},[ce]),Fe=K.useCallback(async O=>{try{const Q=await Promise.all(O.map(async ie=>({canvas:await ie.loadCanvas(),name:`${ie.id}.jpg`})));ce(Q,"batch",!1)}catch{U("Could not load sample batch.")}},[ce]),je=K.useCallback(O=>{x||n(Q=>{var me;const ie=Q.filter(pe=>pe.id!==O);return O===u&&d(((me=ie[0])==null?void 0:me.id)??null),ie})},[u,x]);K.useEffect(()=>{const O=Q=>{var pe;const ie=(pe=Q.clipboardData)==null?void 0:pe.items;if(!ie)return;const me=[];for(const ue of ie)if(ue.type.startsWith("image/")){const be=ue.getAsFile();be&&me.push(be)}if(me.length>0){Q.preventDefault();const ue=l.length>0&&N;Se(me,me.length>1||ue?"batch":g,ue)}};return window.addEventListener("paste",O),()=>window.removeEventListener("paste",O)},[Se,l.length,N,g]);const Ee=K.useCallback(async(O,Q,ie)=>{if(ne){const Te=await un({sourceCanvas:O,provider:B,model:J,fidelity:se,upscale:oe,faceEnhance:!0,backgroundEnhance:!0,signal:Q});return{canvas:jt(Te.canvas,O,1),meta:`${Te.width}×${Te.height} · ${Te.modelName.replace(/ \(.*\)/,"")} · ${(Te.durationMs/1e3).toFixed(1)}s`}}const me=hn(we);if(V==="auto"||V==="ai")try{const Te=await Rn(O,{upscale:oe,fidelity:se,faceRestore:!0,preserveBrightness:me.preserveBrightness,signal:Q,onStatus:ie}),qe=Te.facesRestored>0?`GFPGAN v1.4 (${Te.facesRestored} ${Te.facesRestored===1?"face":"faces"}) + Real-ESRGAN`:"Real-ESRGAN v3";return{canvas:Te.canvas,meta:`${Te.width}×${Te.height} HD · ${qe} · ${(Te.durationMs/1e3).toFixed(1)}s`}}catch(Te){if(Te instanceof DOMException&&Te.name==="AbortError")throw Te;console.warn("[ImageUP] Browser AI unavailable, falling back to Fast WebGL2:",Te),ie==null||ie("Falling back to Fast WebGL2…")}const ue=performance.now(),be=$n(O),fe=me.buildTone(be),le=Math.max(O.width,O.height)>2200?1:oe,xe=fn(me,le,1,fe,be.metrics.noiseLevel);let de,Be="WebGL2 HD";if(le>=2){const Te=xe.denoise>.005?ct(O,{scale:1,denoise:xe.denoise,unblur:0,clarity:0,strength:1,tone:{...Ie}}).canvas:O,qe=await Xt(Te);if(Q.aborted)throw new DOMException("Aborted","AbortError");qe?(de=ct(qe.canvas,{scale:le===4?2:1,denoise:0,unblur:xe.unblur*.92,clarity:xe.clarity,strength:1,tone:fe,preserveBrightness:me.preserveBrightness,colorReference:O}).canvas,Be="Neural CNN"):de=ct(O,xe).canvas}else de=ct(O,xe).canvas;const We=Math.max(1,Math.round(performance.now()-ue));return{canvas:de,meta:`${de.width}×${de.height} HD · ${Be} · ${We}ms`}},[ne,V,B,J,se,oe,we]),ze=K.useCallback(async(O,Q,ie)=>{const me=et.find(fe=>fe.id===a)??et[0],pe=await Wn(O.sourceCanvas,{style:a,strength:t,faceRelight:i,upscale24MP:o,cachedFaces:O.detectedFaces,signal:Q,onStatus:ie}),ue=pe.facesLit>0?` · ${pe.facesLit} ${pe.facesLit===1?"face":"faces"} relit`:"",be=pe.upscaled?"24MP+ ":"";return{canvas:pe.canvas,detectedFaces:pe.detectedFaces,meta:`${pe.width}×${pe.height} · ${be}Smart HDR 5 (${me.name})${ue} · ${pe.durationMs}ms`}},[a,t,i,o]),Me=K.useRef(null),Ue=!!(_&&E&&E.flagshipStatus==="done"&&E.flagshipCanvas),tt=K.useRef(null);tt.current=(E==null?void 0:E.id)??null,K.useEffect(()=>{if(!Ue||!E||x)return;const O=E,Q=window.setTimeout(()=>{var me;(me=Me.current)==null||me.abort();const ie=new AbortController;Me.current=ie,ze(O,ie.signal).then(pe=>{ie.signal.aborted||n(ue=>ue.map(be=>be.id===O.id?{...be,flagshipCanvas:pe.canvas,flagshipStatus:"done",flagshipMeta:pe.meta,flagshipError:null,detectedFaces:pe.detectedFaces.length>0||be.detectedFaces===null?pe.detectedFaces:be.detectedFaces}:be))}).catch(()=>{})},60);return()=>{var ie;window.clearTimeout(Q),(ie=Me.current)==null||ie.abort()}},[a,t,i,o]);const Ze=K.useCallback(async(O=!1)=>{var me,pe;if(l.length===0||x)return;if(!_&&ne&&!q){z(!0),U("Add a Replicate or fal.ai key in Settings to use Cloud Pro AI, or switch Engine to Auto.");return}const Q=O?l:l.filter(ue=>$(ue)!=="done"||!D(ue));if(Q.length===0)return;(me=Me.current)==null||me.abort(),(pe=P.current)==null||pe.abort();const ie=new AbortController;P.current=ie,b(!0),U(null),S(null);try{if(_)for(let ue=0;ue<Q.length&&!ie.signal.aborted;ue++){const be=Q[ue];d(be.id),T(Q.length>1?`Applying Flagship Smart HDR (${ue+1}/${Q.length})…`:"Running Guided Smart HDR 5…"),n(fe=>fe.map(le=>le.id===be.id?{...le,flagshipStatus:"enhancing",flagshipError:null}:le)),await new Promise(fe=>requestAnimationFrame(()=>fe(void 0)));try{const fe=Q.length>1?`Photo ${ue+1}/${Q.length} · `:"",le=await ze(be,ie.signal,xe=>T(`${fe}${xe}`));if(ie.signal.aborted)break;n(xe=>xe.map(de=>de.id===be.id?{...de,flagshipCanvas:le.canvas,flagshipStatus:"done",flagshipMeta:le.meta,flagshipError:null,detectedFaces:le.detectedFaces.length>0||de.detectedFaces===null?le.detectedFaces:de.detectedFaces}:de))}catch(fe){if(fe instanceof DOMException&&fe.name==="AbortError")break;const le=fe instanceof Error?fe.message:"Flagship processing failed.";n(xe=>xe.map(de=>de.id===be.id?{...de,flagshipStatus:"error",flagshipError:le}:de)),U(le)}}else if(ne&&Q.length>1){let ue=0;T(`Enhancing ${Q.length} photos in parallel (Cloud Pro AI)…`);const be=new Set(Q.map(fe=>fe.id));n(fe=>fe.map(le=>be.has(le.id)?{...le,status:"enhancing",error:null}:le)),await vt(Q,3,async fe=>{if(!ie.signal.aborted)try{const le=await Ee(fe.sourceCanvas,ie.signal);if(ie.signal.aborted)return;ue++,T(`Enhanced ${ue} of ${Q.length} photos (Cloud Pro AI)…`),n(xe=>xe.map(de=>de.id===fe.id?{...de,enhancedCanvas:le.canvas,status:"done",meta:le.meta,error:null}:de))}catch(le){if(le instanceof DOMException&&le.name==="AbortError")return;const xe=le instanceof Error?le.message:"Enhancement failed.";n(de=>de.map(Be=>Be.id===fe.id?{...Be,status:"error",error:xe}:Be)),U(xe)}})}else for(let ue=0;ue<Q.length&&!ie.signal.aborted;ue++){const be=Q[ue];d(be.id),T(Q.length>1?`Enhancing photo ${ue+1} of ${Q.length}…`:ne?"Restoring faces & HD clarity…":"Enhancing…"),n(fe=>fe.map(le=>le.id===be.id?{...le,status:"enhancing",error:null}:le)),await new Promise(fe=>requestAnimationFrame(()=>fe(void 0)));try{const fe=Q.length>1?`Photo ${ue+1}/${Q.length} · `:"",le=await Ee(be.sourceCanvas,ie.signal,xe=>T(`${fe}${xe}`));if(ie.signal.aborted)break;n(xe=>xe.map(de=>de.id===be.id?{...de,enhancedCanvas:le.canvas,status:"done",meta:le.meta,error:null}:de))}catch(fe){if(fe instanceof DOMException&&fe.name==="AbortError")break;const le=fe instanceof Error?fe.message:"Enhancement failed.";n(xe=>xe.map(de=>de.id===be.id?{...de,status:"error",error:le}:de)),U(le)}}}finally{b(!1),T(null),P.current=null}},[l,x,_,ne,q,$,D,ze,Ee]),rt=K.useCallback(async()=>{const O=E?D(E):null;if(!E||!O)return;const Q=await Mt(O,Re),ie=URL.createObjectURL(Q),me=document.createElement("a"),pe=E.name.replace(/\.[^/.]+$/,"")||"photo",ue=_?`flagship-${a}`:"enhanced";me.href=ie,me.download=`${pe}-${ue}.${Ut(Re)}`,document.body.appendChild(me),me.click(),me.remove(),setTimeout(()=>URL.revokeObjectURL(ie),1e3),S("single"),setTimeout(()=>S(null),2e3)},[E,D,_,a,Re]),nt=K.useCallback(async()=>{const O=l.filter(Q=>$(Q)==="done"&&D(Q));if(!(O.length===0||M)){W(!0);try{const Q=new Jt,ie=Ut(Re),me=new Set,pe=_?`flagship-${a}`:"enhanced",ue=await vt(O,4,async xe=>{const de=D(xe);return de?Mt(de,Re):null});for(let xe=0;xe<O.length;xe++){const de=ue[xe];if(!de)continue;const Be=O[xe].name.replace(/\.[^/.]+$/,"")||"photo";let We=`${Be}-${pe}.${ie}`,Te=2;for(;me.has(We);)We=`${Be}-${pe}-${Te++}.${ie}`;me.add(We),Q.file(We,de,{compression:"STORE"})}const be=await Q.generateAsync({type:"blob",compression:"STORE"}),fe=URL.createObjectURL(be),le=document.createElement("a");le.href=fe,le.download=_?`ImageUP-flagship-${O.length}.zip`:`ImageUP-batch-${O.length}-HD.zip`,document.body.appendChild(le),le.click(),le.remove(),setTimeout(()=>URL.revokeObjectURL(fe),1500),S("zip"),setTimeout(()=>S(null),2200)}catch(Q){U(Q instanceof Error?Q.message:"Failed to build batch ZIP.")}finally{W(!1)}}},[l,$,D,_,a,Re,M]);return y.jsxs("div",{className:"minimal-app",onDragOver:O=>{O.preventDefault(),l.length>0&&A(!0)},onDragLeave:O=>{O.currentTarget===O.target&&A(!1)},onDrop:O=>{O.preventDefault(),A(!1);const Q=Array.from(O.dataTransfer.files).filter(ie=>ie.type.startsWith("image/"));if(Q.length>0){const ie=l.length>0&&(N||Q.length>1);Se(Q,Q.length>1||ie?"batch":"single",ie)}},children:[y.jsx("input",{ref:h,type:"file",multiple:N,accept:"image/png,image/jpeg,image/webp,image/avif,image/gif",className:"sr-only",onChange:O=>{const Q=Array.from(O.target.files??[]).filter(ie=>ie.type.startsWith("image/"));Q.length>0&&Se(Q,Q.length>1?"batch":g,!1),O.target.value=""}}),y.jsx("input",{ref:j,type:"file",multiple:!0,accept:"image/png,image/jpeg,image/webp,image/avif,image/gif",className:"sr-only",onChange:O=>{const Q=Array.from(O.target.files??[]).filter(ie=>ie.type.startsWith("image/"));Q.length>0&&Se(Q,"batch",!0),O.target.value=""}}),y.jsx("header",{className:"minimal-topbar",children:y.jsxs("div",{className:"topbar-inner",children:[y.jsxs("button",{type:"button",className:"brand-home-btn","aria-label":"ImageUP home",onClick:()=>{var O,Q;(O=Me.current)==null||O.abort(),(Q=P.current)==null||Q.abort(),n([]),d(null),b(!1),U(null)},children:[y.jsx("span",{className:"brand-mark","aria-hidden":"true",children:y.jsx(ar,{size:16,strokeWidth:2.2})}),y.jsx("span",{className:"brand-name",children:"ImageUP"})]}),y.jsxs("nav",{className:"feature-tabs","aria-label":"Studio tools",children:[y.jsxs("button",{type:"button",className:`feature-tab-btn ${_?"":"active"}`,"aria-pressed":!_,disabled:x,onClick:()=>{f("enhance"),U(null),S(null)},children:[y.jsx(kt,{size:14,"aria-hidden":"true"}),y.jsx("span",{children:"Enhance HD"})]}),y.jsxs("button",{type:"button",className:`feature-tab-btn ${_?"active flagship":""}`,"aria-pressed":_,disabled:x,onClick:()=>{f("flagship"),U(null),S(null)},children:[y.jsx(Et,{size:14,"aria-hidden":"true"}),y.jsx("span",{children:"Flagship Camera"})]})]}),y.jsxs("div",{className:"topbar-right",children:[_?y.jsxs("span",{className:"engine-chip flagship-chip",title:"Guided Smart HDR 5 + YuNet Face Metering + OKLab Color Science",children:[y.jsx(Pt,{size:13,"aria-hidden":"true"}),y.jsx("span",{children:"Smart HDR 5 · OKLab"})]}):y.jsxs("button",{type:"button",className:`engine-chip ${ne&&q?"cloud":""}`,onClick:()=>z(!0),title:"Configure enhancement engine or Cloud Pro AI key",children:[ne&&q?y.jsx(Nt,{size:13,"aria-hidden":"true"}):y.jsx(mr,{size:13,"aria-hidden":"true"}),y.jsx("span",{children:ne&&q?"Cloud Pro AI":V==="local"?"Fast WebGL2":"GFPGAN + ESRGAN"})]}),l.length>0&&y.jsxs(y.Fragment,{children:[!N&&y.jsxs("button",{type:"button",className:"topbar-pill-btn",onClick:()=>{var O;return(O=j.current)==null?void 0:O.click()},disabled:x,title:"Add more photos to turn into a batch",children:[y.jsx(Ct,{size:14,"aria-hidden":"true"}),y.jsx("span",{children:"Add Batch"})]}),y.jsxs("button",{type:"button",className:"topbar-pill-btn",onClick:()=>{var O;return(O=h.current)==null?void 0:O.click()},disabled:x,children:[y.jsx(St,{size:14,"aria-hidden":"true"}),y.jsx("span",{children:N?"New Batch":"New Photo"})]})]}),y.jsx("button",{type:"button",className:"topbar-gear-btn",onClick:()=>F(O=>O==="dark"?"light":"dark"),title:C==="dark"?"Switch to light mode":"Switch to dark mode","aria-label":C==="dark"?"Switch to light mode":"Switch to dark mode","aria-pressed":C==="light",children:C==="dark"?y.jsx(Wr,{size:16,"aria-hidden":"true"}):y.jsx(Mr,{size:16,"aria-hidden":"true"})}),y.jsx("button",{type:"button",className:"topbar-gear-btn",onClick:()=>z(!0),title:"Enhancement Settings & Cloud Pro AI","aria-label":"Settings",children:y.jsx(Pr,{size:16,"aria-hidden":"true"})})]})]})}),E?y.jsxs("main",{className:"minimal-workspace",children:[y.jsx(nn,{originalCanvas:E.sourceCanvas,enhancedCanvas:D(E),isEnhancing:x&&$(E)==="enhancing",enhanceStatus:w}),y.jsxs("div",{className:"minimal-dock",children:[L&&y.jsxs("div",{className:"dock-error",role:"alert",children:[y.jsx("span",{children:L}),y.jsx("button",{type:"button",className:"dock-error-close",onClick:()=>U(null),"aria-label":"Dismiss error",children:y.jsx(ft,{size:13,"aria-hidden":"true"})})]}),_&&y.jsxs("div",{className:"flagship-bar","aria-label":"Flagship Camera Smart HDR controls",children:[y.jsx("div",{className:"flagship-style-pills",role:"group","aria-label":"Photographic style",children:et.map(O=>y.jsx("button",{type:"button",className:`flagship-pill ${a===O.id?"active":""}`,"aria-pressed":a===O.id,disabled:x,title:O.tagline,onClick:()=>m(O.id),children:O.name},O.id))}),y.jsx("span",{className:"flagship-sep","aria-hidden":"true"}),y.jsxs("div",{className:"flagship-toggles",children:[y.jsxs("button",{type:"button",className:`flagship-toggle-pill ${i?"active":""}`,"aria-pressed":i,disabled:x,title:"Use YuNet AI to detect backlit/shadowed faces and lift facial exposure naturally",onClick:()=>r(O=>!O),children:[y.jsx(Hr,{size:12,"aria-hidden":"true"}),y.jsx("span",{children:"Face Relight"})]}),y.jsxs("button",{type:"button",className:`flagship-toggle-pill ${o?"active":""}`,"aria-pressed":o,disabled:x,title:"Upgrade 12MP shots with 2× Neural CNN for 24MP+ flagship sharpness",onClick:()=>c(O=>!O),children:[y.jsx(Dr,{size:12,"aria-hidden":"true"}),y.jsx("span",{children:"24MP+"})]}),y.jsxs("label",{className:"flagship-strength-ctrl",title:"Smart HDR & Photonic intensity",children:[y.jsx("span",{children:"HDR"}),y.jsx("input",{type:"range",min:.4,max:1,step:.05,value:t,disabled:x,onChange:O=>e(parseFloat(O.target.value)),className:"flagship-slider","aria-label":"Smart HDR intensity"}),y.jsxs("span",{className:"flagship-strength-val",children:[Math.round(t*100),"%"]})]})]})]}),N&&y.jsx("div",{className:"batch-rail","aria-label":"Batch photo queue",children:y.jsxs("div",{className:"batch-rail-scroll",children:[l.map(O=>{const Q=$(O);return y.jsxs("div",{className:`batch-tile ${O.id===E.id?"active":""}`,children:[y.jsxs("button",{type:"button",className:"batch-tile-select",onClick:()=>d(O.id),"aria-label":`Select ${O.name}`,"aria-current":O.id===E.id?"true":void 0,title:O.name,children:[y.jsx("img",{src:O.thumbUrl,alt:"",draggable:!1}),Q==="enhancing"&&y.jsx("span",{className:"tile-badge tile-badge-busy","aria-label":"Processing",children:y.jsx(Fr,{size:11,className:"spin-icon","aria-hidden":"true"})}),Q==="done"&&y.jsx("span",{className:"tile-badge tile-badge-done","aria-label":"Done",children:y.jsx(st,{size:10,strokeWidth:3,"aria-hidden":"true"})}),Q==="error"&&y.jsx("span",{className:"tile-badge tile-badge-err","aria-label":"Error",children:y.jsx(hr,{size:10,"aria-hidden":"true"})})]}),!x&&l.length>1&&y.jsx("button",{type:"button",className:"tile-remove-btn",onClick:()=>je(O.id),"aria-label":`Remove ${O.name}`,children:y.jsx(ft,{size:10,"aria-hidden":"true"})})]},O.id)}),y.jsxs("button",{type:"button",className:"batch-tile-add",onClick:()=>{var O;return(O=j.current)==null?void 0:O.click()},disabled:x,title:"Add more photos to batch",children:[y.jsx(Ct,{size:15,"aria-hidden":"true"}),y.jsx("span",{children:"Add"})]})]})}),H(E)&&!x&&y.jsx("div",{className:"dock-meta",children:N?`${Z}/${l.length} ${_?"Processed":"Enhanced"} · ${H(E)}`:H(E)}),y.jsx("div",{className:"dock-actions",children:x?y.jsxs("button",{type:"button",className:"btn-dock-secondary",onClick:()=>{var O;return(O=P.current)==null?void 0:O.abort()},children:[y.jsx(ft,{size:16,"aria-hidden":"true"}),y.jsxs("span",{children:["Cancel (",w??"Processing…",")"]})]}):re>0?y.jsxs(y.Fragment,{children:[Z>0&&N&&y.jsxs("button",{type:"button",className:"btn-dock-secondary",onClick:nt,disabled:M,children:[y.jsx(Rt,{size:16,"aria-hidden":"true"}),y.jsxs("span",{children:["Download ",Z," ZIP"]})]}),y.jsxs("button",{type:"button",className:"btn-hero-enhance",onClick:()=>Ze(!1),children:[_?y.jsx(Et,{size:17,"aria-hidden":"true"}):y.jsx(kt,{size:17,"aria-hidden":"true"}),y.jsx("span",{children:_?N?Z>0?`Apply Flagship to ${re} Remaining`:`Apply Flagship to All (${l.length})`:"Apply Flagship Look":N?Z>0?`Enhance ${re} Remaining`:`Enhance All (${l.length})`:"Enhance"})]})]}):N?y.jsxs(y.Fragment,{children:[y.jsxs("button",{type:"button",className:"btn-dock-secondary",onClick:()=>Ze(!0),title:_?"Re-apply current Flagship style to all photos":"Re-enhance all photos with current settings",children:[y.jsx(At,{size:15}),y.jsx("span",{children:_?"Re-Apply All":"Re-Enhance"})]}),y.jsxs("button",{type:"button",className:"btn-dock-secondary",onClick:rt,children:[R==="single"?y.jsx(st,{size:16}):y.jsx(Tt,{size:16}),y.jsx("span",{children:R==="single"?"Saved!":"Download This"})]}),y.jsxs("button",{type:"button",className:"btn-hero-enhance",onClick:nt,disabled:M,children:[R==="zip"?y.jsx(st,{size:18}):y.jsx(Rt,{size:18}),y.jsx("span",{children:M?"Packing ZIP…":R==="zip"?"Saved ZIP!":`Download All (${Z} ZIP)`})]})]}):y.jsxs(y.Fragment,{children:[y.jsxs("button",{type:"button",className:"btn-dock-secondary",onClick:()=>Ze(!0),title:_?"Re-run Flagship Smart HDR with current controls":"Re-run enhancement with current settings",children:[y.jsx(At,{size:15}),y.jsx("span",{children:_?"Re-Apply":"Enhance Again"})]}),y.jsxs("button",{type:"button",className:"btn-hero-enhance",onClick:rt,children:[R==="single"?y.jsx(st,{size:18}):y.jsx(Tt,{size:18}),y.jsx("span",{children:R==="single"?_?"Saved Pro!":"Saved HD!":_?"Download Pro":"Download HD"})]})]})})]})]}):y.jsx(rn,{studioFeature:p,uploadMode:g,onUploadModeChange:s,onFilesSelected:(O,Q)=>Se(O,Q,!1),onSampleSelected:Oe,onSampleBatchSelected:Fe}),k&&y.jsx("div",{className:"global-drop-overlay",children:y.jsxs("div",{className:"global-drop-card",children:[y.jsx(St,{size:36}),y.jsx("span",{children:N?"Drop photos to add to batch":"Drop photo(s) to enhance"})]})}),y.jsx(dn,{open:v,onClose:()=>z(!1),cloudStatus:ee,enginePref:V,onEnginePrefChange:I,provider:B,onProviderChange:te,cloudModel:J,onCloudModelChange:Y,upscale:oe,onUpscaleChange:ve,fidelity:se,onFidelityChange:he,localMode:we,onLocalModeChange:ye,exportFormat:Re,onExportFormatChange:Ce,onKeyChanged:()=>X(O=>O+1)})]})};Yt.createRoot(document.getElementById("root")).render(y.jsx(Zt.StrictMode,{children:y.jsx(Hn,{})}));
