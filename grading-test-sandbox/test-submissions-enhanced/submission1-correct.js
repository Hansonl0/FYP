
function max3(a, b, c) {
  if (a >= b) {
    if (a >= c) {
      return a;
    } else {
      return c;
    }
  } else {
    if (b >= c) {
      return b;
    } else {
      return c;
    }
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const a = parseInt(args[0]);
  const b = parseInt(args[1]);
  const c = parseInt(args[2]);
  console.log(max3(a, b, c));
}

module.exports = { max3 };
