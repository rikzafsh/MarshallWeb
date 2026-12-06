// =============================================================================
// sistem/pawukon.js - siklus 210 hari: nomor pawukon (NP), wuku, wara 1-10,
// pancasuda, rakam, paarasan, ringkel, dan neptu hari/pasaran.
// Butuh: inti/format.js (isOdd)
// =============================================================================

//Mengonversi JD ke Nomor Pawukon (NP)
function jd2np(jd){
  jd = jd2midnight(jd)+64.5;
  const np = (jd%210)+1;
  return np;
}

//Mengonversi NP ke nomor wuku
function np2wuku(np){
  const wuku = Math.floor((np-1)/7)+1;
  return wuku;
}

//Mengonversi JD ke nomor wuku
function jd2wuku(jd){
  const wuku = np2wuku(jd2np(jd));
  return wuku;
}

//Mengonversi NP ke nomor saptawara (w7)
function np2w7(np){
  const w7 = ((np-1)%7)+1;
  return w7;
}

//Mengonversi NP ke nomor pancawara (w5)
function np2w5(np){
  const w5 = (np%5)+1;
  return w5;
}

//Mengonversi NP ke nomor sadwara (w6)
function np2w6(np){
  const w6 = ((np-1)%6)+1;
  return w6;
}

function np2w2Jawa(np){
  return ((np-1)%2)+1;
}

function np2w3(np){
  return ((np-1)%3)+1;
}

// Caturwara: jåyå tiga kali (np 71-73), lalu urutan bergeser 2 (sama untuk Jawa dan Bali)
function np2w4(np){
  return (np<71) ? ((np-1)%4)+1 : (np<=73) ? 3 : ((np-3)%4)+1;
}

function np2w8(np){
  return (np === 71 || np === 72 || np === 73) ? 7 : ((np-1) % 8) + 1;
}

// Astawara Bali: kală tiga kali (np 71-73), lalu urutan bergeser 2 sehingga
// bersambung ke umă dan genap 26 kali per nama (pawukon 210 = 8 x 26 + 2).
// Berbeda dengan np2w8 sesudah np 73.
function np2w8Bali(np){
  if (np < 71) return ((np-1) % 8) + 1;
  if (np <= 73) return 7;
  return ((np-3) % 8) + 1;
}

function np2w9(np){
  return (np < 4) ? 1 : ((np - 4) % 9) + 1;
}

function np2w10Bali(np){
  return (np2neptu75w(np) % 10) + 1;
}

function np2w10Jawa(np){
  return ((np-1)%10)+1;
}

function np2pancasudaAsli(np){
  const kertaaji_w7 = [0, 5, 4, 3, 7, 8, 6, 9];
  const kertaaji_w5 = [0, 5, 9, 7, 4, 8];
  const kertaaji_jumlah = kertaaji_w7[np2w7(np)] + kertaaji_w5[np2w5(np)];
  return ((kertaaji_jumlah-1)%6)+1;
}

function np2pancasudaPawukon (np){
  const kertaaji_w7 = [0, 6, 4, 3, 6, 5, 7, 8];
  const kertaaji_w5 = [0, 5, 9, 7, 4, 8];
  const kertaaji_jumlah = kertaaji_w7[np2w7(np)] + kertaaji_w5[np2w5(np)];
  return ((kertaaji_jumlah-1)%7)+1;
}

function np2rakam(np){
  const kertaaji_w7 = [0, 3, 4, 5, 6, 7, 1, 2];
  const kertaaji_w5 = [0, 2, 3, 4, 5, 1];
  const kertaaji_jumlah = kertaaji_w7[np2w7(np)] + kertaaji_w5[np2w5(np)];
  return ((kertaaji_jumlah-1)%6)+1;
}

function np2paarasan(np){
  return ((np2neptu75w(np)-1) % 10) + 1;
}

//Mengonversi JD ke nomor saptawara (w7)
function jd2w7(jd){
  const w7 = np2w7(jd2np(jd));
  return w7;
}

function jd2w5(jd){
  const w5 = np2w5(jd2np(jd));
  return w5;
}

function jd2w6(jd){
  const w6 = np2w6(jd2np(jd));
  return w6;
}

function jd2w8(jd){
  const w8 = np2w8(jd2np(jd));
  return w8;
}

function jd2w8Bali(jd){
  return np2w8Bali(jd2np(jd));
}

function jd2w9(jd){
  const w9 = np2w9(jd2np(jd));
  return w9;
}

function jd2w10Bali(jd){
  const w10 = np2w10Bali(jd2np(jd));
  return w10;
}

function jd2w10Jawa(jd){
  const np = jd2np(jd);
  const w10 = ((np-1)%10)+1;
  return w10;
}

function jd2pancaWuku(jd){
  const np = jd2np(jd);
  return ((np-1)%35)+1;
}

function jd2pancasudaAsli(jd){
  return np2pancasudaAsli(jd2np(jd));
}

function jd2pancasudaPawukon(jd){
  return np2pancasudaPawukon(jd2np(jd));
}

function jd2rakam(jd){
  return np2rakam(jd2np(jd));
}

function jd2paarasan(jd){
  return np2paarasan(jd2np(jd));
}


function wuku2ringkelWuku(wuku){
  const ringkelWuku = ((wuku-1)%6)+1;
  return ringkelWuku;
}

function np2ringkelWuku(np){
  const ringkelWuku = wuku2ringkelWuku(np2wuku(np));
  return ringkelWuku;
}

function jd2ringkelWuku(jd){
  const ringkelWuku = np2ringkelWuku(jd2np(jd));
  return ringkelWuku;
}

const neptu_pancawara = [0, 5, 9, 7, 4, 8];
const neptu_saptawara = [0, 5, 4, 3, 7, 8, 6, 9];


function jd2neptu7w(jd){
  const neptu7w = neptu_saptawara[jd2w7(jd)];
  return neptu7w;
}
function jd2neptu5w(jd){
  const neptu5w = neptu_pancawara[jd2w5(jd)];
  return neptu5w;
}
function jd2neptu75w(jd){  
  return jd2neptu7w(jd) + jd2neptu5w(jd);
}

function np2neptu7w(np){
  const neptu7w = neptu_saptawara[np2w7(np)];
  return neptu7w;
}
function np2neptu5w(np){
  const neptu5w = neptu_pancawara[np2w5(np)];
  return neptu5w;
}
function np2neptu75w(np){  
  return np2neptu7w(np) + np2neptu5w(np);
}


function jd2w1Jawa(jd){
  const w1 = jd/jd;
  return w1;
}

function jd2w1Bali(jd){
  const w1 = isOdd(jd2neptu75w(jd)) ? 1 : 2;
  return w1;
}

function jd2w2Jawa(jd){
  return np2w2Jawa(jd2np(jd));
}

function jd2w2Bali(jd){
  const w2 = isOdd(jd2neptu75w(jd)) ? 2 : 1;
  return w2;
}

function jd2w3(jd){
  return np2w3(jd2np(jd));
}

function jd2w4(jd){
  return np2w4(jd2np(jd));
}