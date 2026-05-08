import base64
with open('frontend/src/assets/images/pet-ui/generated/pet-choice-frame-dog.png', 'rb') as f:
    d = base64.b64encode(f.read()).decode()
with open('frontend/src/assets/images/pet-ui/generated/pet-choice-frame-cat.png', 'rb') as f:
    c = base64.b64encode(f.read()).decode()
html = f'<body style="background: red;"><img src="data:image/png;base64,{d}" /><img src="data:image/png;base64,{c}" /></body>'
with open('c:/tmp/preview-original.html', 'w') as f:
    f.write(html)
