from sqlalchemy.orm import Session

from app.models.user import User


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_username(self, username: str):
        return self.db.query(User).filter(User.username == username).first()

    def get_by_email(self, email: str):
        return self.db.query(User).filter(User.email == email).first()

    def get_by_id(self, user_id: int):
        return self.db.query(User).filter(User.id == user_id).first()

    def get_all(self, skip: int = 0, limit: int = 100, role: str | None = None):
        query = self.db.query(User)
        if role:
            query = query.filter(User.role == role)
        total = query.count()
        items = query.order_by(User.id.desc()).offset(skip).limit(limit).all()
        return total, items

    def create(
        self,
        username: str,
        hashed_password: str,
        role: str,
        full_name: str | None = None,
        email: str | None = None,
        is_active: bool = True,
    ) -> User:
        user = User(
            username=username,
            hashed_password=hashed_password,
            role=role,
            full_name=full_name,
            email=email,
            is_active=is_active,
        )
        self.db.add(user)
        self.db.flush()
        return user

    def update(self, user: User, data: dict) -> User:
        for key, value in data.items():
            setattr(user, key, value)
        self.db.flush()
        return user

    def delete(self, user: User) -> None:
        self.db.delete(user)
        self.db.flush()
