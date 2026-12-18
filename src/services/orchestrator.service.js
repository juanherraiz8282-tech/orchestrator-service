'use strict';

const crypto = require('crypto');

async function executePredictionFlow(customCorrelationId) {
  const acquisitionUrl = process.env.ACQUISITION_URL;
  const predictionUrl = process.env.PREDICTION_URL;

  if (!acquisitionUrl || !predictionUrl) {
    const error = new Error('Faltan ACQUISITION_URL o PREDICTION_URL en las variables de entorno');
    error.status = 500;
    throw error;
  }

  const correlationId = customCorrelationId || crypto.randomUUID();

  // 1. Obtener features desde acquisition-service
  const acqRes = await fetch(acquisitionUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });

  if (!acqRes.ok) {
    const detail = await acqRes.text();
    const error = new Error(`Error en acquisition-service (${acqRes.status}): ${detail}`);
    error.status = 502;
    throw error;
  }

  const acqData = await acqRes.json();

  // 2. Pedir predicción a prediction-service
  const predRes = await fetch(predictionUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      features: acqData.features,
      meta: {
        dataId: acqData.dataId,
        source: 'orchestrator',
        correlationId
      }
    })
  });

  if (!predRes.ok) {
    const detail = await predRes.text();
    const error = new Error(`Error en prediction-service (${predRes.status}): ${detail}`);
    error.status = 502;
    throw error;
  }

  const predData = await predRes.json();

  return {
    correlationId,
    dataId: acqData.dataId,
    features: acqData.features,
    ...predData
  };
}

module.exports = {
  executePredictionFlow
};