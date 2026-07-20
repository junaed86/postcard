import json
import os
import math

# Automatically finds the folder where this script lives, preventing path nesting errors
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

# If the script is placed inside 'public', look directly for 'data/postcards.json'
if os.path.basename(SCRIPT_DIR) == 'public':
    DATASOURCE = os.path.join(SCRIPT_DIR, 'data', 'postcards.json')
else:
    # If the script lives in 'frontend', look inside 'public/data/postcards.json'
    DATASOURCE = os.path.join(SCRIPT_DIR, 'public', 'data', 'postcards.json')

def load_data():
    if not os.path.exists(DATASOURCE):
        raise FileNotFoundError(f"Could not find data file at: {os.path.abspath(DATASOURCE)}")
    
    with open(DATASOURCE, 'r', encoding='utf-8') as f:
        return json.load(f)

def save_data(data):
    with open(DATASOURCE, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2)
    print(f"\n🎉 Success! Safely updated all {len(data)} items with cluster positions.")
    print(f"File updated at: {os.path.abspath(DATASOURCE)}")

def process_with_sklearn(raw_data):
    import numpy as np
    from sklearn.decomposition import PCA
    from sklearn.cluster import KMeans

    print("Using scikit-learn pipeline engine...")
    
    features = []
    for card in raw_data:
        dist = float(card.get('distance', 1000))
        time = float(card.get('time', 10))
        features.append([dist, time, dist * time, dist / (time + 0.1)])

    features = np.array(features)
    
    # 1. Dimensionality Reduction (Correct parameter: n_components)
    pca = PCA(n_components=2)
    coords = pca.fit_transform(features)

    min_val, max_val = coords.min(axis=0), coords.max(axis=0)
    denom = (max_val - min_val)
    denom[denom == 0] = 1.0
    norm_coords = 0.05 + 0.90 * (coords - min_val) / denom

    # 2. Clustering (Fixed parameter here: n_clusters)
    kmeans = KMeans(n_clusters=3, random_state=42, n_init='auto')
    cluster_ids = kmeans.fit_predict(features)

    topic_labels = {0: "Nature Topic", 1: "City Architecture", 2: "Beach & Coastline"}

    for i, card in enumerate(raw_data):
        card['x_2d'] = float(norm_coords[i][0])
        card['y_2d'] = float(norm_coords[i][1])
        card['cluster_id'] = int(cluster_ids[i])
        card['cluster_label'] = topic_labels[int(cluster_ids[i])]

    return raw_data

def process_with_pure_python(raw_data):
    print("⚠️ Scikit-learn not available. Running pure mathematical distribution pipeline...")
    topic_labels = {0: "Nature Topic", 1: "City Architecture", 2: "Beach & Coastline"}
    
    for i, card in enumerate(raw_data):
        dist = float(card.get('distance', 1000))
        time = float(card.get('time', 10))
        
        angle = (dist * 0.005) + (time * 0.1)
        radius = 0.1 + 0.35 * (math.sin(dist) + 1)
        
        x = 0.5 + radius * math.cos(angle)
        y = 0.5 + radius * math.sin(angle)
        
        card['x_2d'] = max(0.05, min(0.95, float(x)))
        card['y_2d'] = max(0.05, min(0.95, float(y)))
        
        c_id = i % 3
        card['cluster_id'] = c_id
        card['cluster_label'] = topic_labels[c_id]

    return raw_data

def main():
    try:
        print("Reading raw postcard dataset...")
        data = load_data()
        print(f"Loaded {len(data)} postcards successfully.")
        
        try:
            processed_data = process_with_sklearn(data)
        except ImportError:
            processed_data = process_with_pure_python(data)
            
        save_data(processed_data)
        
    except Exception as e:
        print(f"\n❌ Error encountered during pipeline run: {str(e)}")

if __name__ == '__main__':
    main()