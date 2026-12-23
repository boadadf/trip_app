import unittest
from server import init_db, add_profile_to_db

# Mock database setup for testing
class TestProfiles(unittest.TestCase):
    def setUp(self):
        self.conn = sqlite3.connect('test_data.db')
        self.cursor = self.conn.cursor()
        self.cursor.execute('DROP TABLE IF EXISTS profiles')
        self.cursor.execute('''
            CREATE TABLE profiles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                age INTEGER NOT NULL,
                interests TEXT
            )
        ''')
        self.conn.commit()

    def tearDown(self):
        self.conn.close()

    def test_add_profile_success(self):
        # Test adding a valid profile
        result = add_profile_to_db('Alice', 28, 'travel, hiking')
        self.assertTrue(result)
        
        self.cursor.execute("SELECT * FROM profiles")
        rows = self.cursor.fetchall()
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0][1], 'Alice')
        self.assertEqual(rows[0][2], 28)
        self.assertEqual(rows[0][3], 'travel, hiking')

    def test_add_profile_invalid_age(self):
        # Test adding profile with invalid age
        result = add_profile_to_db('Bob', 15, 'reading')
        self.assertFalse(result)

    def test_add_profile_empty_name(self):
        # Test adding profile with empty name
        result = add_profile_to_db('', 30, 'music')
        self.assertFalse(result)

if __name__ == '__main__':
    unittest.main()