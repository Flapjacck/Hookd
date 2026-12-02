const users = [
  { key: 'maya', displayName: 'Maya Lin', email: 'maya@example.com', bio: 'Bedroom producer. Lo-fi beats and late night loops.' },
  { key: 'theo', displayName: 'Theo Grant', email: 'theo@example.com', bio: 'Synth nerd making retro wave from Waterloo.' },
  { key: 'ava', displayName: 'Ava Brooks', email: 'ava@example.com', bio: 'Acoustic sketches and voice memos turned songs.' },
  { key: 'sam', displayName: 'Sam Okafor', email: 'sam@example.com', bio: 'Drum machines, field recordings and odd time.' },
]

const tracks = [
  { user: 'maya', title: 'Midnight Loop', description: 'A soft pulse for the last train home.', notes: [220, 261.63, 329.63], plays: 2 },
  { user: 'maya', title: 'Rainy Window Beat', description: 'Warm chords under a rainy evening.', notes: [196, 246.94, 293.66], plays: 5 },
  { user: 'theo', title: 'Neon Drive', description: 'A bright night ride through the city.', notes: [261.63, 329.63, 392], plays: 1 },
  { user: 'theo', title: 'Arcade Sunset', description: 'Pixel lights fading into dusk.', notes: [293.66, 369.99, 440], plays: 3 },
  { user: 'theo', title: 'Grid Runner', description: 'A quick synth pattern with a steady pulse.', notes: [174.61, 220, 349.23], plays: 4 },
  { user: 'ava', title: 'Paper Boats', description: 'A small melody for a slow morning.', notes: [329.63, 392, 440], plays: 0 },
  { user: 'ava', title: 'Morning Porch', description: 'A gentle sketch before the day begins.', notes: [261.63, 311.13, 349.23], plays: 2 },
  { user: 'sam', title: 'Field Notes', description: 'Rhythmic fragments from a walk outside.', notes: [146.83, 196, 246.94], plays: 1 },
  { user: 'sam', title: 'Seven Eight Shuffle', description: 'An uneven groove that still swings.', notes: [164.81, 220, 277.18], plays: 3 },
]

const follows = [
  ['maya', 'theo'], ['maya', 'ava'], ['theo', 'maya'],
  ['ava', 'maya'], ['ava', 'sam'], ['sam', 'theo'],
]

const likes = [
  ['maya', 'Neon Drive'], ['maya', 'Arcade Sunset'],
  ['theo', 'Midnight Loop'], ['theo', 'Morning Porch'],
  ['ava', 'Neon Drive'], ['ava', 'Field Notes'], ['ava', 'Rainy Window Beat'],
  ['sam', 'Neon Drive'], ['sam', 'Midnight Loop'], ['sam', 'Paper Boats'],
]

module.exports = { users, tracks, follows, likes }
