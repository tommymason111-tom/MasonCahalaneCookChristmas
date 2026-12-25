cd /tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/li; P=../bl/venv/bin/python; $P sheet.py e3i.jpg 6 330 out/e3p_iphone_{hall,living_a,kitchen_b,dining_a,nan,spare}.jpg && $P sheet.py e3c.jpg 3 640 out/e3p_pc_{hall,living_a,kitchen_b,dining_a,nan,spare}.jpg && $P - <<'P2'
from PIL import Image
a=Image.open('e3i.jpg'); b=Image.open('e3c.jpg'); w=1920; a=a.resize((w,a.height*w//a.width)); o=Image.new('RGB',(w,a.height+b.height)); o.paste(a,(0,0)); o.paste(b,(0,a.height)); o.save('e3.jpg',quality=90); print('made')
P2
