# THE FAMILY'S CARS, THE MEASUREMENTS (metres). The outside (cars.py) and the inside (carsin.py) are made by two people at once, so both keep to
# these to within a centimetre and a half: that's how they fit. Axes as everything here: x right (as you look AT the front of the car), z up, the
# FRONT faces -y; y = 0 is the middle of its length, z = 0 the road. Every part of a car is made IN THE CAR'S OWN PLACE (origin=(0, 0, 0) on @thing),
# except the wheel and the steering wheel, which are about their own middles.
# British cars: THE DRIVER SITS ON THE CAR'S RIGHT, which is -x here.
import numpy as np

def _t(*p): a = np.array(p, float); return lambda y, a=a: np.interp(y, a[:, 0], a[:, 1])

# the round badge on the BMW, 512 across (on its nose, its boot, its wheels and its steering wheel)
ROUND = '<circle cx="256" cy="256" r="256" fill="#d3d6d9"/><circle cx="256" cy="256" r="240" fill="#0b0c0e"/><circle cx="256" cy="256" r="158" fill="#d3d6d9"/><g transform="translate(256 256)"><circle r="150" fill="#f4f6f8"/><path d="M0 0H-150A150 150 0 0 1 0 -150ZM0 0H150A150 150 0 0 1 0 150Z" fill="#1c7ec4"/></g><path id="a" d="M75 256A181 181 0 0 1 437 256" fill="none"/><text font-family="Montserrat" font-weight="800" font-size="72" letter-spacing="34" fill="#f4f6f8"><textPath href="#a" startOffset="52.5%" text-anchor="middle">BMW</textPath></text>'

CARS = {
 'captur': dict(name='Renault Captur (new shape, 2024 on)', owner='NAN', plate='NAN', paint='mid grey metallic (as the photo), BLACK roof, black mirrors, roof rails', L=4.239, W=1.797, H=1.576,
   front=-2.12, back=2.119, axle=(-1.262, 1.377), track=0.785, wheel_r=0.343, wheel_w=0.225, clear=0.17,
   screen=((-1.02, 1.02), (-0.27, 1.485)),            # the windscreen's bottom and top on the centre line: (y, z)
   backglass=((1.70, 1.42), (1.99, 1.07)), pillars=dict(A=(-0.90, -0.12), B=0.36, C=1.22, end=1.72),     # A: where it meets the belt line, and the roof
   belt=_t((-1.0, 1.02), (0.0, 1.03), (1.0, 1.07), (1.7, 1.14)), belt_w=_t((-1.0, 0.80), (-0.5, 0.845), (0.5, 0.86), (1.3, 0.835), (1.8, 0.74)),           # the bottom of the side glass: height, and how far out
   roof_z=_t((-0.27, 1.485), (0.1, 1.54), (0.5, 1.552), (1.0, 1.53), (1.72, 1.43)), rail_z=_t((-0.2, 1.45), (0.3, 1.495), (1.0, 1.48), (1.7, 1.39)), rail_w=_t((-0.2, 0.60), (0.4, 0.645), (1.2, 0.625), (1.75, 0.57)),   # the roof's middle; its edge above the doors: height, and how far out
   steer=dict(at=(-0.365, -0.265, 0.945), tilt=24, d=0.36), eye=(-0.365, 0.21, 1.265), seat_z=0.66, rear_seat=(1.08, 0.68)),
 'ecosport': dict(name='Ford EcoSport (2014 to 2017)', owner='KAREN', plate='KAREN', paint='black, shiny; silver lower bumper lip; chrome-edged grille; roof rails; the spare wheel in its cover on the back door', L=4.017, W=1.765, H=1.66,
   front=-2.008, back=2.009, axle=(-1.160, 1.359), track=0.76, wheel_r=0.327, wheel_w=0.205, clear=0.19,
   screen=((-0.98, 1.07), (-0.30, 1.555)),
   backglass=((1.80, 1.50), (1.96, 1.12)), pillars=dict(A=(-0.86, -0.16), B=0.33, C=1.15, end=1.70),
   belt=_t((-1.0, 1.04), (0.0, 1.07), (1.0, 1.12), (1.75, 1.20)), belt_w=_t((-1.0, 0.77), (-0.5, 0.82), (0.5, 0.84), (1.3, 0.825), (1.85, 0.77)),
   roof_z=_t((-0.30, 1.555), (0.1, 1.61), (0.5, 1.622), (1.0, 1.61), (1.80, 1.53)), rail_z=_t((-0.2, 1.52), (0.3, 1.565), (1.0, 1.555), (1.78, 1.48)), rail_w=_t((-0.2, 0.60), (0.4, 0.64), (1.2, 0.63), (1.8, 0.60)),
   steer=dict(at=(-0.355, -0.225, 0.985), tilt=26, d=0.37), eye=(-0.355, 0.24, 1.315), seat_z=0.70, rear_seat=(1.05, 0.72)),
 'juke': dict(name='Nissan Juke (second shape, 2020 on)', owner='JIMMY', plate='JIMMY', paint='bright deep blue (as the photo), the roof blue too; black arches and sills; black mirrors', L=4.210, W=1.800, H=1.595,
   front=-2.105, back=2.105, axle=(-1.275, 1.361), track=0.78, wheel_r=0.343, wheel_w=0.215, clear=0.18,
   screen=((-1.00, 1.05), (-0.24, 1.505)),
   backglass=((1.62, 1.44), (1.98, 1.13)), pillars=dict(A=(-0.88, -0.10), B=0.36, C=1.12, end=1.50),
   belt=_t((-1.0, 1.03), (0.0, 1.06), (0.8, 1.10), (1.5, 1.21)), belt_w=_t((-1.0, 0.79), (-0.5, 0.835), (0.5, 0.85), (1.3, 0.80), (1.8, 0.70)),
   roof_z=_t((-0.24, 1.505), (0.1, 1.55), (0.5, 1.565), (1.0, 1.53), (1.65, 1.445)), rail_z=_t((-0.2, 1.47), (0.3, 1.505), (1.0, 1.475), (1.6, 1.38)), rail_w=_t((-0.2, 0.60), (0.4, 0.64), (1.1, 0.60), (1.6, 0.54)),
   steer=dict(at=(-0.365, -0.255, 0.960), tilt=24, d=0.36), eye=(-0.365, 0.22, 1.280), seat_z=0.67, rear_seat=(1.05, 0.70)),
 'bmw': dict(name='BMW 630d M Sport Gran Turismo (G32, 2017 on)', owner='PAUL', plate='PAUL', paint='black with a lot of blue in it (as the photo), all the trim gloss black; blue brakes; ivory leather inside', L=5.091, W=1.902, H=1.538,
   front=-2.546, back=2.545, axle=(-1.658, 1.412), track=0.800, wheel_r=0.350, wheel_w=0.250, clear=0.16,
   screen=((-1.075, 1.045), (-0.205, 1.472)),
   backglass=((1.42, 1.437), (2.25, 1.120)), pillars=dict(A=(-0.87, -0.05), B=0.285, C=1.10, end=1.60),
   belt=_t((-1.0, 1.008), (0.0, 1.050), (1.0, 1.085), (1.4, 1.12), (1.9, 1.15)), belt_w=_t((-1.0, 0.855), (-0.5, 0.872), (0.5, 0.882), (1.2, 0.872), (1.9, 0.80)),
   roof_z=_t((-0.215, 1.468), (0.1, 1.522), (0.45, 1.538), (0.8, 1.525), (1.1, 1.497), (1.5, 1.42)), rail_z=_t((-0.2, 1.425), (0.1, 1.462), (0.5, 1.478), (0.9, 1.462), (1.2, 1.425), (1.5, 1.365), (1.8, 1.28)), rail_w=_t((-0.2, 0.60), (0.4, 0.645), (0.9, 0.635), (1.3, 0.605), (1.8, 0.555)),
   steer=dict(at=(-0.375, -0.320, 0.928), tilt=24, d=0.36), eye=(-0.375, 0.155, 1.235), seat_z=0.64, rear_seat=(1.08, 0.65)),
}
