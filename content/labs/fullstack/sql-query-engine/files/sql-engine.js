function innerJoin(left, right, leftKey, rightKey) {
  // TODO: implement hash-indexed INNER JOIN
  return [];
}

function groupAndAggregate(rows, groupKey, valueKey) {
  // TODO: return { [group]: { count, sum, avg } }
  return {};
}

function windowRowNumber(rows, partitionKey, orderKey) {
  // TODO: assign rowNum (1-based) descending by orderKey per partition
  return [];
}

module.exports = { innerJoin, groupAndAggregate, windowRowNumber };
