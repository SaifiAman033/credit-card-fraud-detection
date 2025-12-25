import pickle
import numpy as np
from sklearn.linear_model import LogisticRegression

# Dummy dataset (college project friendly)
X = np.array([[100], [200], [300], [400], [500], [600], [700], [800]])
y = np.array([0, 0, 0, 0, 1, 1, 1, 1])  # 0=Genuine, 1=Fraud

model = LogisticRegression()
model.fit(X, y)

pickle.dump(model, open("model.pkl", "wb"))
print("✅ model.pkl created")
