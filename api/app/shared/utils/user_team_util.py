from typing import Optional

from app.infrastructure.dynamodb import DynamoDBOperator
from app.shared.logger import Logger


class UserTeamUtil:
    """User team information utility class"""
    
    def __init__(self):
        self._logger = Logger()
        self._user_db = DynamoDBOperator(table_name="userDB", region_name="ap-northeast-1")
    
    def get_user_team(self, user_id: str) -> str:
        """
        Get team name for the given user ID
        
        Args:
            user_id: User ID (email)
            
        Returns:
            team_name: Team name ("admin", "other", etc.)
        """
        try:
            user_data = self._user_db.read(key={"user_id": user_id})
            team_name = user_data.get("team_name", "other") if user_data else "other"
            self._logger.info(f"User {user_id} belongs to team: {team_name}")
            return team_name
        except Exception as e:
            self._logger.warn(f"Failed to get team for user {user_id}: {e}")
            return "other"
    
    def is_admin(self, user_id: str) -> bool:
        """
        Check if the user is admin
        
        Args:
            user_id: User ID (email)
            
        Returns:
            bool: True if user is admin, False otherwise
        """
        return self.get_user_team(user_id) == "admin"