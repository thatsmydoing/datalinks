function buildIndex(list, key) {
  var dictionary = Object.fromEntries(list.map((item) => [item[key], item]));
  function find(id) {
    return dictionary[id];
  }
  return {
    dictionary,
    find
  }
}

module.exports = { buildIndex }
