/**
 * const manager = new ShapeSetManager();
 * const editor = new ShapeEditor(canvas);
 *
 * manager.saveSet('triangle', editor.points);
 *
 * const points = manager.loadSet('triangle');
 * if (points) editor.points = points;
 *
 * console.log(manager.listSets());
 *
 * manager.deleteSet('triangle');
 */

class ShapeSetManager {
    constructor(storageKey = 'shapeSets') {
        this.storageKey = storageKey;
        this.shapeSets = this._loadFromStorage();
    }

    _loadFromStorage() {
        const raw = localStorage.getItem(this.storageKey);
        try {
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            console.warn('Invalid shape sets data in storage');
            return {};
        }
    }

    _saveToStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.shapeSets));
    }

    saveSet(name, points) {
        if (!name || !Array.isArray(points)) return false;
        this.shapeSets[name] = points.map(p => ({ x: p.x, y: p.y }));
        this._saveToStorage();
        return true;
    }

    loadSet(name) {
        return this.shapeSets[name] || null;
    }

    deleteSet(name) {
        if (this.shapeSets[name]) {
            delete this.shapeSets[name];
            this._saveToStorage();
            return true;
        }
        return false;
    }

    listSets() {
        return Object.keys(this.shapeSets);
    }

    clearAll() {
        this.shapeSets = {};
        this._saveToStorage();
    }
}
