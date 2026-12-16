import type { Exercise } from './types'

/** The moves inside each warm-up and cool-down card. */
export const MOVES: Record<string, string[]> = {
  'd1-warmup': ['Arm circles', 'Wall slides', 'Scapular push-ups'],
  'd2-warmup': ['Band pull-aparts', 'Scapular pull-ups', 'Cat-cow'],
  'd3-warmup': ['Leg swings', 'Bodyweight squats', 'Walking lunges with a twist'],
  'd4-warmup': ['Arm circles', 'Leg swings', 'Cat-cow', 'Bodyweight squats'],
  'd1-cooldown': ['Doorway chest stretch', 'Cross-body shoulder stretch', 'Overhead triceps stretch'],
  'd2-cooldown': ['Lat stretch', 'Biceps wall stretch', 'Forearm stretch'],
  'd3-cooldown': ['Quad stretch', 'Hamstring stretch', 'Hip flexor stretch', 'Calf stretch'],
  'd4-cooldown': ['Doorway chest stretch', 'Hip flexor stretch', 'Child’s pose'],
}

/** Setup and the thing to watch for, by exercise, option or move name. */
export const CUES: Record<string, string> = {
  'Arm circles': 'Arms out to the sides. Start small and grow the circles, both directions.',
  'Wall slides': 'Back and forearms on the wall. Slide up and down without arching your lower back.',
  'Scapular push-ups': 'Arms straight in a push-up position. Let your shoulder blades pinch, then push them apart.',
  'Band pull-aparts': 'Arms straight ahead. Pull the band to your chest by squeezing your shoulder blades; ribs down.',
  'Scapular pull-ups': 'Hang with straight arms. Pull your shoulders down and away from your ears, then relax.',
  'Cat-cow': 'On hands and knees, slowly round your back, then let it dip. Move with your breath.',
  'Leg swings': 'Hold a wall. Swing front to back, then side to side. Stay tall and let the range build.',
  'Bodyweight squats': 'Feet about shoulder width. Sit between your heels, knees following your toes.',
  'Walking lunges with a twist': 'Step into a lunge and turn your chest toward the front leg. Keep the front heel down.',
  'Doorway chest stretch': 'Forearm on the frame, elbow at shoulder height. Step through until your chest stretches.',
  'Cross-body shoulder stretch': 'Pull one straight arm across your chest. Keep the shoulder down.',
  'Overhead triceps stretch': 'Elbow up beside your head, hand down your back. Gently guide the elbow with the other hand.',
  'Lat stretch': 'Hold a rack or frame and sit your hips back until the side of your back stretches.',
  'Biceps wall stretch': 'Palm on the wall behind you, arm straight. Turn your body away slowly.',
  'Forearm stretch': 'Arm straight. Gently pull your fingers back with the palm up, then down.',
  'Quad stretch': 'Standing, hold your ankle behind you. Knees together, hips tucked under.',
  'Hamstring stretch': 'Heel forward, leg nearly straight. Hinge at the hips with a flat back.',
  'Hip flexor stretch': 'Half kneeling. Tuck your hips under and shift forward without arching your back.',
  'Calf stretch': 'Hands on the wall, back leg straight, heel pressed down.',
  'Child’s pose': 'Knees wide, hips back to your heels, arms long. Breathe slowly.',
  'Pike Push-Ups': 'Hips high, hands shoulder width. Lower your head forward of your hands, elbows angled back.',
  'Wall Handstand Holds': 'Chest or back to the wall, arms locked, push tall through your shoulders. Know how to step down.',
  'Dips': 'Shoulders down. Lower until your elbows are about 90 degrees, then press up without shrugging.',
  'Incline Dumbbell Press': 'Bench at a low incline, feet planted. Lower to your upper chest, elbows slightly tucked.',
  'Seated Dumbbell Lateral Raises': 'Sit tall. Raise to shoulder height leading with the elbows; no swinging.',
  'Cable Rope Pushdowns': 'Elbows pinned to your sides. Spread the rope at the bottom and control the way up.',
  'Chest-to-Bar Pull-Ups': 'Start from a full hang. Drive your elbows down and back until your chest meets the bar.',
  'Banded Muscle-Up Transitions': 'With a band helping, practice rolling your chest over the bar. Keep the bar close.',
  'False-Grip Dead Hangs': 'Wrists over the rings or bar. Hang as straight as you can without losing the grip.',
  'Scapular Pulls': 'Hang with straight arms and pull your shoulder blades down. Elbows do not bend.',
  'Weighted Pull-Ups': 'Add weight with a belt or a dumbbell between your feet. Full hang to chin over the bar.',
  'Heavy Lat Pulldowns': 'Chest up, slight lean back. Pull elbows to your ribs and bring the bar to your upper chest.',
  'Chest-Supported Row': 'Chest stays on the pad. Row toward your hips and pause with shoulder blades squeezed.',
  'Seated Cable Row': 'Sit tall, knees soft. Pull to your stomach without rocking your torso.',
  'Face Pulls': 'Rope at face height. Pull toward your forehead with elbows high, hands finishing apart.',
  'Rear Delt Flyes': 'Hinge or use the machine. Sweep your arms wide with soft elbows; do not shrug.',
  'Incline Dumbbell Curls': 'Lie back on the incline, arms hanging. Curl without letting your elbows drift forward.',
  'Hammer Curls': 'Palms face each other. Elbows stay by your sides.',
  'Hack Squat': 'Back flat on the pad, feet shoulder width. Go as deep as you can with heels down.',
  'Smith Squat': 'Feet slightly ahead of the bar. Brace, sit down between your heels, and drive up.',
  'Goblet Squat': 'Hold the weight at your chest. Elbows go inside your knees at the bottom.',
  'Romanian Deadlift': 'Soft knees, push your hips back, weight close to your legs. Stop before your back rounds.',
  'Walking Lunges': 'Long steps, torso tall. Lower the back knee toward the floor.',
  'Bulgarian Split Squats': 'Back foot on a bench. Drop straight down and drive through the front foot.',
  'Hip Abductor & Adductor Machines': 'Sit back against the pad. Move slowly both ways and pause at the end.',
  'Speed Intervals': 'Warm up first. Hard means only a few words at a time; easy means full recovery.',
  'Boxing': 'Hands up, chin down. Return each punch to guard.',
  'Heavy Bag': 'Wrap your hands. Straight wrists, snap punches back, keep your feet moving.',
  'Shadowboxing': 'Move your feet and finish every combination in guard.',
  'Push-Ups': 'Body in one line. Elbows about 45 degrees, chest close to the floor.',
  'Pull-Ups': 'Full hang to chin over the bar, without kicking.',
  'Inverted Rows': 'Body straight under a low bar. Pull your chest to it.',
  'Back Extensions': 'Hinge at the hips and rise until your body is straight, no higher.',
  'Glute Bridges': 'Feet flat, squeeze your glutes to lift. Do not arch your lower back.',
  'Hanging Knee Raises': 'No swinging. Curl your hips up, not just your knees.',
  'Hanging Leg Raises': 'Legs long, lift with control and lower slowly.',
  'Ab Wheel': 'From your knees, roll out only as far as your lower back stays flat.',
  'Zone 2 Run': 'Easy enough to talk in full sentences.',
  'Incline Walk': 'Brisk, without holding the rails. You should be able to talk.',
}

export interface Guide { name: string; cues: string; videos: string }

/** What to explain for a card: its moves, the option picked, or every option until one is. */
export function guidesFor(ex: Exercise, choice?: string): Guide[] {
  const names = MOVES[ex.id] ?? (ex.options ? (choice ? [choice] : ex.options) : [ex.name])
  return names.filter((n) => CUES[n]).map((name) => ({
    name,
    cues: CUES[name]!,
    videos: `https://www.youtube.com/results?search_query=${encodeURIComponent(`how to ${name} form`)}`,
  }))
}
