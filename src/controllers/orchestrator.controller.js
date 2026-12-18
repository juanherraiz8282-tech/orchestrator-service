'use strict';

const orchestratorService = require('../services/orchestrator.service');

function health(req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'orchestrator-service'
  });
}

async function createExecution(req, res) {
  try {
    const result = await orchestratorService.executePredictionFlow(
      req.body?.correlationId
    );
    return res.status(201).json(result);
  } catch (error) {
    console.error('Error en orchestrator-service:', error);
    return res.status(error.status || 500).json({
      message: error.status ? error.message : 'Internal server error'
    });
  }
}

module.exports = {
  health,
  createExecution
};