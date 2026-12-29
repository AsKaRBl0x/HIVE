// Strict OIDC RS256 verification using Node's maintained cryptographic primitives.
// No token-controlled key URLs, algorithms, or issuer locations are followed.
const {createPublicKey,verify}=require('node:crypto');
function verifyIdentity(token,jwks,{issuer,audience,nonce,now=Date.now()/1000}){
 if(typeof token!=='string'||token.length>32000)throw Error('Missing or oversized ID token');
 const parts=token.split('.');if(parts.length!==3||parts.some(s=>!s||!/^[A-Za-z0-9_-]+$/.test(s)))throw Error('Invalid ID token encoding');
 const header=JSON.parse(Buffer.from(parts[0],'base64url').toString('utf8'));
 if(header.alg!=='RS256'||typeof header.kid!=='string'||header.crit||header.jku||header.jwk||header.x5u)throw Error('Unsupported identity signature header');
 const keys=jwks.keys?.filter(k=>k.kid===header.kid&&k.kty==='RSA'&&(!k.use||k.use==='sig')&&(!k.alg||k.alg==='RS256')&&(!k.key_ops||k.key_ops.includes('verify')));
 if(!keys||keys.length!==1)throw Error('Identity signing key not found');
 const key=createPublicKey({key:keys[0],format:'jwk'});if((key.asymmetricKeyDetails?.modulusLength||0)<2048)throw Error('Unsupported identity key size');
 if(!verify('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),key,Buffer.from(parts[2],'base64url')))throw Error('Invalid identity signature');
 const p=JSON.parse(Buffer.from(parts[1],'base64url').toString('utf8'));
 const aud=Array.isArray(p.aud)?p.aud:[p.aud];
 if(p.iss!==issuer||!aud.includes(audience)||(aud.length>1&&p.azp!==audience)||(p.azp&&p.azp!==audience))throw Error('Identity issuer or audience mismatch');
 if(typeof p.exp!=='number'||p.exp<=now||p.nbf!==undefined&&(typeof p.nbf!=='number'||p.nbf>now+30)||p.iat!==undefined&&(typeof p.iat!=='number'||p.iat>now+30))throw Error('Identity token expired or not yet valid');
 if(typeof p.sub!=='string'||!p.sub||typeof p.nonce!=='string'||p.nonce!==nonce)throw Error('Identity subject or nonce mismatch');
 return p;
}
module.exports={verifyIdentity};
