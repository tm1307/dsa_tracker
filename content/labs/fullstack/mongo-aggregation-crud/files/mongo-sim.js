function matchDoc(doc, query = {}) {
  // TODO: evaluate Mongo-style equality and $eq/$gt/$gte/$lt/$in operators
  return false;
}

function projectDoc(doc, projection = {}) {
  // TODO: apply include (1) or exclude (0) projection
  return {};
}

function runPipeline(docs, stages = []) {
  // TODO: execute $match, $sort, and $limit stages
  return [];
}

module.exports = { matchDoc, projectDoc, runPipeline };
