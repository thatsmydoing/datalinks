var util = require('./util');
var struct = require('./struct');

function parse(alphax, blurbsx) {
  var list = util.getList('TECHNOLOGY', alphax)
    .map(util.splitComma)
    .map(parseArray)
    .filter(validTech)

  var byId = struct.buildIndex(list, 'id');
  var byIndex = struct.buildIndex(list, 'index');

  addSuccessors(list, byId.find);
  calculateLevels(list, byId.find);

  util.getEntries('TECH', blurbsx).forEach(item => {
    var tech = byIndex.find(item.index);
    if(tech) {
      tech.blurb = item.entry;
    }
  });
  return list;
}

var flagEffects = [
  'FUNGUS_NUTRIENTS',
  'FUNGUS_MINERALS',
  'FUNGUS_ENERGY',
  'GENE_DEFENSE',
  'ALLOW_GENE_ATROCITY',
  'REVEAL_MAP',
  'INCREASE_COMMERCE',
  'PROBE_TEAM_IMPROVE',
  'FREE_TECH'
];

function parseArray(arr, index) {
  var name = arr[0];
  var id = arr[1];
  var weights = util.parseWeights(arr, 2);
  var prereqs = [];
  if(arr[6] != 'None') {
    prereqs.push(arr[6]);
  }
  if(arr[7] != 'None') {
    prereqs.push(arr[7]);
  }
  var special = util.parseFlags(flagEffects, arr[8]);
  var direction = getDirection(weights);

  return {
    id,
    index,
    name,
    direction,
    weights,
    prerequisites: prereqs,
    successors: [],
    special
  }
}

function getDirection(weights) {
  return Object.entries(weights)
    .reduce((acc, [name, value]) => {
      if (value > acc[1]) {
        return [name, value];
      } else {
        return acc;
      }
    }, [undefined, -1])[0];
}

function validTech(tech) {
  return tech.prerequisites.indexOf('Disable') < 0;
}

function addSuccessors(list, byId) {
  list.forEach(function(tech) {
    tech.prerequisites.map(byId).forEach(function(prereq) {
      prereq.successors.push(tech.id);
    });
  });
}

function calculateLevels(list, byId) {
  var queue = list.filter(tech => tech.prerequisites.length == 0);
  while(queue.length > 0) {
    var tech = queue.shift();
    if(tech.level) {
      continue;
    }
    if(tech.prerequisites.length == 0) {
      tech.level = 1;
    }
    else {
      var prerequisites = tech.prerequisites.map(byId);
      var levels = prerequisites.map(({ level }) => level);
      if(levels.every(Boolean)) {
        tech.level = 1 + levels.reduce((a, b) => Math.max(a, b), 0);
      }
    }

    if(tech.level) {
      queue = queue.concat(tech.successors.map(byId));
    }
    else {
      queue.push(tech);
    }
  }
}

module.exports = { parse };
