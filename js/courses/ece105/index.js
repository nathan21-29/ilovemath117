import { chaptersFromNotes } from '../from-notes.js';
import { additionalTopics } from './coverage.js';

const chapters = chaptersFromNotes([
  [1, "Modeling Motion", [
    ["Models and predictions", 7, "A mechanics prediction requires both a model and an initial state, often a position and velocity.",
      ["definition", "Knowing only a particle’s initial position generally determines its future motion.", false, "Different initial velocities at the same position can produce different trajectories."]],
  ]],
  [2, "Position and Motion", [
    ["Velocity and acceleration", 20, "Differentiate position to get velocity, then differentiate velocity to get acceleration. Integrating velocity gives displacement.",
      ["computation", "If $x(t)=3t^2$ in SI units, give the velocity in m/s at $t=2$ s.", 12, "Differentiate to get $v(t)=6t$, then substitute $t=2$."]],
    ["Circular motion", 24, "Acceleration points inward for uniform circular motion and has magnitude $v^2/r$.",
      ["computation", "A particle moves at $6$ m/s around a circle of radius $3$ m. Find its acceleration magnitude in m/s².", 12, "Use $v^2/r=36/3=12$."]],
  ]],
  [3, "Reference Frames and Newton’s Laws", [
    ["Inertia and reference frames", 30, "In an inertial frame, zero net force gives constant velocity. A frame accelerating relative to an inertial frame is non-inertial.",
      ["definition", "An object moving at constant velocity in an inertial frame has zero net force.", true, "Its acceleration is zero, so its net force is zero."]],
    ["Action and reaction", 33, "Third-law force pairs act on distinct bodies. A free-body diagram includes the forces acting on just the selected body.",
      ["theorem", "The weight and normal force on a book resting on a table form a third-law pair.", false, "Both act on the book. The reaction to the table’s force on the book is the book’s force on the table."]],
  ]],
  [4, "Forces and Constraints", [
    ["Static and kinetic friction", 44, "Static friction adjusts to prevent relative slipping up to its limiting magnitude $\\mu_sN$. Kinetic friction opposes relative sliding.",
      ["theorem", "Static friction always has magnitude $\\mu_sN$.", false, "That expression gives a maximum. The actual static friction may be smaller."]],
    ["Circular dynamics", 59, "Resolve the forces along the inward radial direction. Their net inward component is $mv^2/r$.",
      ["computation", "A $2$ kg mass moves at $5$ m/s in a circle of radius $10$ m. Find the inward net force in newtons.", 5, "Compute $mv^2/r=2(25)/10=5$ N."]],
  ]],
  [5, "Momentum and Conservation", [
    ["Impulse and system momentum", 70, "Momentum is $\\vec p=m\\vec v$. A system’s change in momentum equals the external impulse. Internal force pairs cancel in the system sum.",
      ["computation", "A constant net force of $-3$ N acts for $4$ s along an axis. Find the signed change in momentum in kg·m/s.", -12, "The signed impulse is $(-3)(4)=-12$ N·s."]],
  ]],
  [6, "Work and Energy", [
    ["Work and kinetic energy", 74, "Net work equals the change in kinetic energy. A constant force does work $Fd\\cos\\theta$, where $\\theta$ is the angle to the displacement.",
      ["computation", "A constant force of $5$ N acts along a displacement of $4$ m. Find its work in joules.", 20, "The force and displacement are parallel, so $W=Fd=20$ J."]],
    ["Mechanical energy and friction", 80, "When conservative forces do all the work, $K+U$ stays constant. Work by other forces can change mechanical energy.",
      ["theorem", "Kinetic friction on a sliding block can reduce its mechanical energy while total energy is conserved.", true, "Mechanical energy can be converted to thermal energy."]],
  ]],
  [7, "Collisions", [
    ["Centre of mass and system momentum", 87, "The centre-of-mass velocity equals the total momentum divided by total mass. System momentum is conserved during a collision if external impulse is negligible.",
      ["computation", "A $2$ kg cart moving at $6$ m/s sticks to a stationary $4$ kg cart. Find their final speed in m/s.", 2, "Divide the initial momentum $12$ kg·m/s by the combined mass $6$ kg."]],
    ["Elastic and inelastic collisions", 89, "An elastic collision conserves kinetic energy. In a perfectly inelastic collision the bodies move together afterward.",
      ["theorem", "Every collision that conserves momentum also conserves kinetic energy.", false, "In an inelastic collision some kinetic energy becomes internal energy."]],
  ]],
  [8, "Rotational Motion", [
    ["Torque and moment of inertia", 106, "Torque magnitude is force times perpendicular moment arm. For a rigid body about a fixed axis, $\\sum\\tau=I\\alpha$.",
      ["computation", "A $6$ N force acts perpendicular to a lever arm of length $0.5$ m. Find the torque magnitude in N·m.", 3, "Multiply by the perpendicular lever arm to get $6(0.5)=3$ N·m."]],
    ["Angular momentum", 115, "About a chosen origin, $\\vec L=\\vec r\\times\\vec p$. The net external torque changes the system’s angular momentum about that origin.",
      ["theorem", "A particle moving in a straight line has zero angular momentum about every origin.", false, "Its angular momentum can be nonzero if the line of motion misses the origin."]],
  ]],
  [9, "Translation and Rotation", [
    ["Pulleys with mass", 128, "Apply a force equation to each translating body and a torque equation to the pulley. A rope that does not slip imposes $a=R\\alpha$ in magnitude.",
      ["theorem", "The tensions on opposite sides of an accelerating pulley with rotational inertia must be equal.", false, "Their difference can provide the torque that accelerates the pulley."]],
    ["Rolling without slipping", 135, "For rolling on a stationary surface, $v_{\\rm CM}=R\\omega$ when both speeds are taken as positive. Include both translational and rotational kinetic energy.",
      ["computation", "A wheel of radius $0.4$ m rolls at $2$ m/s without slipping. Find its angular speed in rad/s.", 5, "Divide the centre-of-mass speed by the radius to get $2/0.4=5$ rad/s."]],
  ]],
  [10, "Harmonic Motion", [
    ["Springs and pendulums", 149, "An ideal spring gives $\\omega=\\sqrt{k/m}$. At small angles a simple pendulum is approximately a harmonic oscillator.",
      ["theorem", "With spring constant fixed, increasing the attached mass increases angular frequency.", false, "Angular frequency is inversely proportional to $\\sqrt m$."]],
    ["Damping and driving", 161, "Damping removes mechanical energy. A periodic force can sustain oscillations, with a large response near resonance when damping is weak.",
      ["theorem", "An undriven damped oscillator loses mechanical energy over successive cycles.", true, "The damping force does negative work."]],
  ]],
  [11, "Traveling Waves", [
    ["Wavelength and speed", 171, "Crests of a traveling sinusoid advance at $v=f\\lambda$. A transverse wave displaces the medium perpendicular to propagation.",
      ["computation", "A wave has frequency $8$ Hz and wavelength $0.5$ m. Find its speed in m/s.", 4, "Multiply frequency by wavelength to get $8(0.5)=4$ m/s."]],
    ["Waves on a string", 172, "A uniform taut string has wave speed $v=\\sqrt{T/\\mu}$, with tension $T$ and mass per length $\\mu$.",
      ["theorem", "Doubling mass per unit length at fixed tension increases wave speed.", false, "Wave speed decreases by a factor of $1/\\sqrt{2}$."]],
  ]],
  [12, "Reflection and Standing Waves", [
    ["Reflection and superposition", 189, "A pulse reflected from a fixed end inverts. At an ideal free end it reflects upright. In a linear medium, overlapping displacements add.",
      ["theorem", "A pulse reflecting from a fixed end returns without inversion.", false, "The sign reverses so that the fixed endpoint remains at zero displacement."]],
    ["Standing waves", 200, "Equal sinusoidal waves traveling in opposite directions can create a standing wave. For a string fixed at both ends, $\\lambda_n=2L/n$.",
      ["computation", "Find the fundamental wavelength in metres for a $3$ m string fixed at both ends.", 6, "The endpoints are nodes separated by half a wavelength, so $\\lambda_1=2(3)=6$ m."]],
  ]],
], { additionalTopics });

export default {
  id: 'ece105',
  code: 'ECE 105',
  name: 'Physics',
  title: 'ECE 105 Drill',
  storageKey: 'study-site:ece105',
  chapters,
  categories: {
    definition: { label: 'Definition', plural: 'definition' },
    theorem: { label: 'Theorem', plural: 'theorem' },
    computation: { label: 'Computation', plural: 'computation' },
  },
  inputHelp: 'Enter a number without units. The question gives the expected units.',
  source: 'Making Physics Make Sense: How Simple Principles Can Explain Complex Dynamics',
};
