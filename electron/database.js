/**
 * @deprecated - LEGACY BACKUP FILE
 * This file is no longer used. All database logic has been moved to main.js using Supabase.
 * Kept for reference only.
 * 
 * Current database: Supabase PostgreSQL (see main.js)
 * URL: https://qloxuvcanqzxkpccouxk.supabase.co
 */

const mysql = require('mysql2/promise');

class Database {
    constructor() {
        this.connection = null;
        this.userId = 1; // Default user for desktop app
    }

    async connect() {
        try {
            // Create connection to MySQL (XAMPP default settings)
            this.connection = await mysql.createConnection({
                host: 'localhost',
                user: 'root',
                password: '',
                port: 3306
            });

            // Create database if not exists
            await this.connection.execute('CREATE DATABASE IF NOT EXISTS revoclip');
            await this.connection.execute('USE revoclip');

            // Create tables
            await this.createTables();

            // Create default user
            await this.createDefaultUser();

            console.log('Database connected successfully');
            return true;
        } catch (error) {
            console.error('Database connection error:', error);
            return false;
        }
    }

    async createTables() {
        // Users table
        await this.connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE,
        email VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

        // Folders table
        await this.connection.execute(`
      CREATE TABLE IF NOT EXISTS folders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        name VARCHAR(100),
        parent_id INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

        // Clips table
        await this.connection.execute(`
      CREATE TABLE IF NOT EXISTS clips (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        title VARCHAR(255),
        file_path VARCHAR(500),
        thumbnail_path VARCHAR(500),
        duration INT DEFAULT 0,
        game_name VARCHAR(100),
        folder_id INT NULL,
        views INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE SET NULL
      )
    `);

        // Settings table
        await this.connection.execute(`
      CREATE TABLE IF NOT EXISTS settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        setting_key VARCHAR(50),
        setting_value TEXT,
        UNIQUE KEY unique_setting (user_id, setting_key),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    }

    async createDefaultUser() {
        try {
            await this.connection.execute(
                'INSERT IGNORE INTO users (id, username, email) VALUES (?, ?, ?)',
                [1, 'default_user', 'user@revoclip.local']
            );
        } catch (error) {
            // User already exists
        }
    }

    async saveClip(clipData) {
        try {
            const [result] = await this.connection.execute(
                `INSERT INTO clips (user_id, title, file_path, duration, game_name, folder_id)
         VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    this.userId,
                    clipData.title || 'Untitled Clip',
                    clipData.filePath,
                    clipData.duration || 0,
                    clipData.gameName || null,
                    clipData.folderId || null
                ]
            );
            return result.insertId;
        } catch (error) {
            console.error('Save clip error:', error);
            return null;
        }
    }

    async getClips(folderId = null) {
        try {
            let query = 'SELECT * FROM clips WHERE user_id = ?';
            let params = [this.userId];

            if (folderId !== null) {
                query += ' AND folder_id = ?';
                params.push(folderId);
            }

            query += ' ORDER BY created_at DESC';

            const [rows] = await this.connection.execute(query, params);
            return rows;
        } catch (error) {
            console.error('Get clips error:', error);
            return [];
        }
    }

    async deleteClip(clipId) {
        try {
            await this.connection.execute(
                'DELETE FROM clips WHERE id = ? AND user_id = ?',
                [clipId, this.userId]
            );
            return true;
        } catch (error) {
            console.error('Delete clip error:', error);
            return false;
        }
    }

    async updateClip(clipId, data) {
        try {
            const updates = [];
            const params = [];

            if (data.title) {
                updates.push('title = ?');
                params.push(data.title);
            }
            if (data.folderId !== undefined) {
                updates.push('folder_id = ?');
                params.push(data.folderId);
            }
            if (data.gameName) {
                updates.push('game_name = ?');
                params.push(data.gameName);
            }

            if (updates.length === 0) return false;

            params.push(clipId, this.userId);

            await this.connection.execute(
                `UPDATE clips SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
                params
            );
            return true;
        } catch (error) {
            console.error('Update clip error:', error);
            return false;
        }
    }

    async getFolders() {
        try {
            const [rows] = await this.connection.execute(
                'SELECT * FROM folders WHERE user_id = ? ORDER BY name',
                [this.userId]
            );
            return rows;
        } catch (error) {
            console.error('Get folders error:', error);
            return [];
        }
    }

    async createFolder(name, parentId = null) {
        try {
            const [result] = await this.connection.execute(
                'INSERT INTO folders (user_id, name, parent_id) VALUES (?, ?, ?)',
                [this.userId, name, parentId]
            );
            return result.insertId;
        } catch (error) {
            console.error('Create folder error:', error);
            return null;
        }
    }

    async deleteFolder(folderId) {
        try {
            await this.connection.execute(
                'DELETE FROM folders WHERE id = ? AND user_id = ?',
                [folderId, this.userId]
            );
            return true;
        } catch (error) {
            console.error('Delete folder error:', error);
            return false;
        }
    }

    close() {
        if (this.connection) {
            this.connection.end();
        }
    }
}

module.exports = { Database };
