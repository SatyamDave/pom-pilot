import { useState, useEffect } from 'react';

export function usePatient() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [briefing, setBriefing] = useState(null);
  const [briefingLoading, setBriefingLoading] = useState(false);
  const [briefingError, setBriefingError] = useState(null);
  const [draft, setDraft] = useState(null);
  const [draftLoading, setDraftLoading] = useState(false);
  const [draftError, setDraftError] = useState(null);
  const [handoff, setHandoff] = useState(null);
  const [handoffLoading, setHandoffLoading] = useState(false);
  const [handoffError, setHandoffError] = useState(null);

  // Fetch patient list on mount
  useEffect(() => {
    fetchPatients();
  }, []);

  // Fetch briefing when patient is selected
  useEffect(() => {
    if (selectedPatient) {
      fetchBriefing(selectedPatient.id, false);
    } else {
      setBriefing(null);
    }
  }, [selectedPatient]);

  async function fetchPatients() {
    try {
      const response = await fetch('/api/patients');
      if (!response.ok) throw new Error('Failed to fetch patients');
      const data = await response.json();
      setPatients(data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  }

  async function selectPatient(id) {
    const patient = patients.find((p) => p.id === id);
    setSelectedPatient(patient);
    setDraft(null);
    setHandoff(null);
  }

  async function fetchBriefing(id, refresh = false) {
    setBriefingLoading(true);
    setBriefingError(null);

    try {
      const url = `/api/patients/${id}/briefing${refresh ? '?refresh=true' : ''}`;
      const response = await fetch(url);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to fetch briefing');
      }

      const data = await response.json();
      setBriefing(data);
    } catch (error) {
      console.error('Error fetching briefing:', error);
      setBriefingError(error.message);
    } finally {
      setBriefingLoading(false);
    }
  }

  async function generateDraft(message, tone = 'encouraging') {
    if (!selectedPatient) return;

    setDraftLoading(true);
    setDraftError(null);

    try {
      const response = await fetch(`/api/patients/${selectedPatient.id}/draft`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patient_id: selectedPatient.id,
          patient_message: message,
          tone,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to generate draft');
      }

      const data = await response.json();
      setDraft(data);
    } catch (error) {
      console.error('Error generating draft:', error);
      setDraftError(error.message);
    } finally {
      setDraftLoading(false);
    }
  }

  async function generateHandoff() {
    if (!selectedPatient) return;

    setHandoffLoading(true);
    setHandoffError(null);

    try {
      const response = await fetch(`/api/patients/${selectedPatient.id}/handoff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Failed to generate handoff');
      }

      const data = await response.json();
      setHandoff(data);
    } catch (error) {
      console.error('Error generating handoff:', error);
      setHandoffError(error.message);
    } finally {
      setHandoffLoading(false);
    }
  }

  return {
    patients,
    selectedPatient,
    briefing,
    briefingLoading,
    briefingError,
    draft,
    draftLoading,
    draftError,
    handoff,
    handoffLoading,
    handoffError,
    selectPatient,
    fetchBriefing,
    generateDraft,
    generateHandoff,
  };
}
