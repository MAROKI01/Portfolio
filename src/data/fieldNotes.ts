export const FIELD_NOTES = [
  {
    id: 'npcs-mistral-ai',
    label: 'Mistral NPCs',
    roleLabel: 'Team project · game frontend & AI bridge',
    figure: 'Game frontend · local gameplay capture',
    imageAlt: 'The original Babylon.js game showing the player in the forest and the quest panel',
    overview: 'A browser game where characters remember previous conversations and an AI director reacts to player choices.',
    contribution: 'For the team hackathon project, I worked on the Babylon.js game environment, player and NPC animation, and the frontend bridge to the AI dialogue service.',
    evidence: 'https://github.com/ABNmmd/NPCs-MistarlAI-Hackathon/commit/a8706ccd',
    evidenceLabel: 'My frontend contribution',
    steps: ['Player makes a choice', 'NPC recalls the conversation', 'World reacts'],
  },
  {
    id: 'video-face-search',
    label: 'Video Face Search',
    roleLabel: 'Personal project · vision pipeline & timeline',
    figure: 'Plotly timeline · example segments rendered by the project',
    imageAlt: 'The project’s Plotly timeline, showing example detection segments on a time axis',
    overview: 'A video tool that finds where faces appear and lets you navigate those moments on a timeline.',
    contribution: 'I built the Python and Streamlit tool that connects face detection with timestamped segments and an interactive Plotly timeline.',
    evidence: 'https://github.com/MAROKI01/Video-face-search/blob/master/utils/visualization.py',
    evidenceLabel: 'Timeline implementation',
    steps: ['Read a video frame', 'Detect a face', 'Mark the moment on the timeline'],
  },
] as const;

export function getFieldNote(id: string) {
  return FIELD_NOTES.find(note => note.id === id);
}
