/**
 * A utility to convert numbers to Lithuanian words, specifically formatted for currency (Euros and cents).
 */

const vienetai = ["", "vienas", "du", "trys", "keturi", "penki", "šeši", "septyni", "aštuoni", "devyni"];
const niolikos = ["dešimt", "vienuolika", "dvylika", "trylika", "keturiolika", "penkiolika", "šešiolika", "septyniolika", "aštuoniolika", "devyniolika"];
const desimtys = ["", "", "dvidešimt", "trisdešimt", "keturiasdešimt", "penkiasdešimt", "šešiasdešimt", "septyniasdešimt", "aštuoniasdešimt", "devyniasdešimt"];

function getHundreds(num: number): string {
  const h = Math.floor(num / 100);
  if (h === 0) return "";
  if (h === 1) return "šimtas ";
  return vienetai[h] + " šimtai ";
}

function getTensAndUnits(num: number): string {
  const rem = num % 100;
  if (rem === 0) return "";
  if (rem < 10) return vienetai[rem] + " ";
  if (rem < 20) return niolikos[rem - 10] + " ";
  
  const t = Math.floor(rem / 10);
  const u = rem % 10;
  return desimtys[t] + " " + (u > 0 ? vienetai[u] + " " : "");
}

function processGroup(num: number): string {
  return (getHundreds(num) + getTensAndUnits(num)).trim();
}

function convertIntegerToWords(num: number): string {
  if (num === 0) return "nulis";

  let words = "";

  const millions = Math.floor(num / 1000000);
  const remainderAfterMillions = num % 1000000;
  
  if (millions > 0) {
    const groupWords = processGroup(millions);
    if (millions === 1 || (millions % 10 === 1 && millions % 100 !== 11)) {
        words += groupWords + " milijonas ";
    } else if (millions % 10 === 0 || (millions % 100 >= 11 && millions % 100 <= 19)) {
        words += groupWords + " milijonų ";
    } else {
        words += groupWords + " milijonai ";
    }
  }

  const thousands = Math.floor(remainderAfterMillions / 1000);
  const remainderAfterThousands = remainderAfterMillions % 1000;

  if (thousands > 0) {
    const groupWords = processGroup(thousands);
    if (thousands === 1 || (thousands % 10 === 1 && thousands % 100 !== 11)) {
        words += groupWords + " tūkstantis ";
    } else if (thousands % 10 === 0 || (thousands % 100 >= 11 && thousands % 100 <= 19)) {
        words += groupWords + " tūkstančių ";
    } else {
        words += groupWords + " tūkstančiai ";
    }
  }

  if (remainderAfterThousands > 0) {
    words += processGroup(remainderAfterThousands);
  }

  return words.trim();
}

export function numberToWordsLithuanianCurrency(amount: number): string {
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  
  // Format to 2 decimal places to handle float precision issues safely
  const formattedAmount = absAmount.toFixed(2);
  const [eurosStr, centsStr] = formattedAmount.split('.');
  
  const euros = parseInt(eurosStr, 10);
  const cents = parseInt(centsStr, 10);

  let euroWords = convertIntegerToWords(euros);
  // Capitalize first letter
  euroWords = euroWords.charAt(0).toUpperCase() + euroWords.slice(1);

  const signStr = isNegative ? "Minus " : "";
  
  // E.g., "Šimtas dvidešimt trys Eur 50 ct"
  return `${signStr}${euroWords} Eur ${cents} ct`.trim();
}
