import unittest
from server import init_db, add_itinerary_to_db

# Mock database setup for testing
class TestItineraries(unittest.TestCase):
    def setUp(self):
        self.conn = sqlite3.connect('test_data.db')
        self.cursor = self.conn.cursor()
        self.cursor.execute('DROP TABLE IF EXISTS itineraries')
        self.cursor.execute('''
            CREATE TABLE itineraries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                date TEXT NOT NULL,
                location TEXT NOT NULL,
                details TEXT
            )
        ''')
        self.conn.commit()

    def tearDown(self):
        self.conn.close()

    def test_add_itinerary_success(self):
        # Test adding a valid itinerary
        result = add_itinerary_to_db('2025-04-05', 'Paris', 'Visit Eiffel Tower')
        self.assertTrue(result)
        
        self.cursor.execute("SELECT * FROM itineraries")
        rows = self.cursor.fetchall()
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0][1], '2025-04-05')
        self.assertEqual(rows[0][2], 'Paris')
        self.assertEqual(rows[0][3], 'Visit Eiffel Tower')

    def test_add_itinerary_missing_date(self):
        # Test adding itinerary with missing date
        result = add_itinerary_to_db('', 'Tokyo', 'See Shibuya')
        self.assertFalse(result)

    def test_add_itinerary_missing_location(self):
        # Test adding itinerary with missing location
        result = add_itinerary_to_db('2025-04-05', '', 'See Osaka')
        self.assertFalse(result)

if __name__ == '__main__':
    unittest.main()