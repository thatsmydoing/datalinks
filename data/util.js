function getList(header, text) {
  return getEntry(header, text).split('\n');
}

function getEntry(header, text) {
  var regex = new RegExp('^#'+header+'\n([\\s\\S]*?)\n\n', 'm');
  return regex.exec(text)[1].trim();
}

function getEntries(type, text) {
  var regex = new RegExp('^#'+type+'(\\d+)\n(\n|([\\s\\S]*?)\n\n)', 'mg');

  var match;
  var results = [];
  while((match = regex.exec(text)) != null) {
    var num = parseInt(match[1]);
    var entry = match[2].replace(/\n*$/, '');
    results.push({
      index: num,
      entry: entry
    });
  }
  return results;
}

function parseFlags(effects, flags) {
  return effects.flatMap((effect, index) => {
    if(flags.charAt(index) == '1') {
      return [effect];
    }
    return [];
  });
}

function parseWeights(arr, offset) {
  return {
    conquer: parseInt(arr[offset]),
    discover: parseInt(arr[offset+1]),
    build: parseInt(arr[offset+2]),
    explore: parseInt(arr[offset+3])
  };
}

function splitComma(text, limit) {
  return text.split(/,\s*/);
}

module.exports = {
  getList,
  getEntry,
  getEntries,
  parseFlags,
  parseWeights,
  splitComma
}
