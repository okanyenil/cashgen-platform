// Kullanım: node tools/encrypt.js <data.json> <şifre dosyası> <çıktı data.enc.json>
// AES-256-GCM, anahtar PBKDF2-SHA256 (310000 tur) ile şifreden türetilir. Tarayıcı WebCrypto ile çözer.
const fs=require('fs'),c=require('crypto');
const [,,inp,pwf,out]=process.argv;
const pw=fs.readFileSync(pwf,'utf8').trim(),salt=c.randomBytes(16),iv=c.randomBytes(12),iter=310000;
const key=c.pbkdf2Sync(pw,salt,iter,32,'sha256');
const ci=c.createCipheriv('aes-256-gcm',key,iv);
const ct=Buffer.concat([ci.update(fs.readFileSync(inp)),ci.final(),ci.getAuthTag()]);
fs.writeFileSync(out,JSON.stringify({v:1,iter,salt:salt.toString('base64'),iv:iv.toString('base64'),ct:ct.toString('base64'),at:new Date().toISOString()}));
console.log('ok',ct.length);
