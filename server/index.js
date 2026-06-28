import cors from 'cors';
import express from 'express';

const app = express();
const port = process.env.PORT || 5318;

app.use(cors());
app.use(express.json());

const shipments = [
  {
    id: 'D-1234567',
    status: 'On Time',
    origin: 'WH - Nashville',
    destination: 'WH - San Diego',
    location: 'Fairview East',
    type: 'Dry Goods',
    temperature: '82 deg C',
    trackerId: 'aftb-5b578a987054',
    battery: 97,
    pairedAt: '08/01 10:45 AM',
    alert: 'None',
    eta: '9/6 2:10 PM',
    reportedAt: '9/8 1:03 PM',
    progress: 74,
    coordinates: { x: 67, y: 72 },
    route: [
      { x: 18, y: 14 },
      { x: 27, y: 25 },
      { x: 35, y: 40 },
      { x: 49, y: 52 },
      { x: 58, y: 66 },
      { x: 67, y: 72 }
    ],
    notes: [
      {
        author: 'Kathryn Murphy',
        body: 'Tracker paired and reporting at expected interval.',
        createdAt: '8:42 AM'
      }
    ]
  },
  {
    id: 'D-5678943',
    status: 'Delayed',
    origin: 'WH - Jacksonville',
    destination: 'WH - Phoenix',
    location: 'WH - Newark',
    type: 'Dry Goods',
    temperature: '82 deg C',
    trackerId: 'ntc-93b42a001889',
    battery: 91,
    pairedAt: '08/01 10:45 AM',
    alert: 'Tampering Detected',
    eta: '9/7 5:45 PM',
    reportedAt: '9/8 1:03 PM',
    progress: 42,
    coordinates: { x: 49, y: 48 },
    route: [
      { x: 31, y: 11 },
      { x: 37, y: 24 },
      { x: 42, y: 33 },
      { x: 49, y: 48 }
    ],
    notes: [
      {
        author: 'Operations',
        body: 'Driver reported a loading bay inspection delay.',
        createdAt: '9:08 AM'
      }
    ]
  },
  {
    id: 'D-4480192',
    status: 'In Transit',
    origin: 'WH - Newark',
    destination: 'WH - Miami',
    location: 'West River',
    type: 'Medical Supplies',
    temperature: '38 deg C',
    trackerId: 'med-02a7719032',
    battery: 88,
    pairedAt: '08/02 12:11 PM',
    alert: 'Temperature Watch',
    eta: '9/6 8:25 PM',
    reportedAt: '9/8 12:48 PM',
    progress: 61,
    coordinates: { x: 58, y: 59 },
    route: [
      { x: 22, y: 18 },
      { x: 33, y: 28 },
      { x: 40, y: 41 },
      { x: 58, y: 59 }
    ],
    notes: []
  },
  {
    id: 'D-7712604',
    status: 'At Destination',
    origin: 'WH - Dallas',
    destination: 'WH - Chicago',
    location: 'Chicago Yard',
    type: 'High Value',
    temperature: '71 deg C',
    trackerId: 'hvc-7712ff90',
    battery: 99,
    pairedAt: '08/03 9:30 AM',
    alert: 'None',
    eta: 'Arrived',
    reportedAt: '9/8 12:30 PM',
    progress: 100,
    coordinates: { x: 73, y: 28 },
    route: [
      { x: 21, y: 70 },
      { x: 36, y: 55 },
      { x: 50, y: 42 },
      { x: 73, y: 28 }
    ],
    notes: []
  }
];

function summarize(shipment) {
  const { notes, route, ...summary } = shipment;
  return summary;
}

app.get('/api/shipments', (req, res) => {
  const q = String(req.query.q || '').toLowerCase();
  const data = q
    ? shipments.filter((shipment) =>
        [shipment.id, shipment.status, shipment.origin, shipment.destination, shipment.location, shipment.type]
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
    : shipments;

  res.json({
    query: req.query.q || '',
    metrics: {
      atOrigin: 1105,
      inTransit: 1249,
      atDestination: 1395,
      noTampering: 3095,
      tampering: 654,
      onTime: 2411,
      delayed: 1338,
      temperatureClear: 3120,
      temperatureAlerts: 577
    },
    shipments: data.map(summarize)
  });
});

app.get('/api/shipments/:id', (req, res) => {
  const shipment = shipments.find((item) => item.id === req.params.id);
  if (!shipment) {
    res.status(404).json({ message: 'Shipment not found' });
    return;
  }

  res.json(shipment);
});

app.post('/api/shipments/:id/notes', (req, res) => {
  const shipment = shipments.find((item) => item.id === req.params.id);
  if (!shipment) {
    res.status(404).json({ message: 'Shipment not found' });
    return;
  }

  const note = {
    author: req.body.author || 'Operations',
    body: req.body.body || '',
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  shipment.notes.unshift(note);
  res.status(201).json(note);
});

app.listen(port, () => {
  console.log(`Shipping API listening on http://localhost:${port}`);
});
