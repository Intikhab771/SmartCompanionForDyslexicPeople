"""
SafeGuard Layer - PII Masking and Encryption
Ensures privacy-first data handling before LLM calls and storage
"""

import re
import os
import uuid
import base64
import hashlib
from typing import Tuple, Dict, Any
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

from app.models.schemas import MicroWin


class SafeguardLayer:
    """
    Privacy-first safeguard layer that:
    1. Masks PII before sending to LLM
    2. Encrypts data before storage
    3. Restores masked content after processing
    """
    
    # PII patterns to detect and mask
    PII_PATTERNS = {
        'email': r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b',
        'phone': r'\b(\+?1?[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b',
        'ssn': r'\b\d{3}[-]?\d{2}[-]?\d{4}\b',
        'credit_card': r'\b(?:\d{4}[-\s]?){3}\d{4}\b',
        'name_prefix': r'\b(Mr\.|Mrs\.|Ms\.|Dr\.|Prof\.)\s+[A-Z][a-z]+\b',
        'address': r'\b\d+\s+[A-Za-z]+\s+(Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr)\b',
        'zipcode': r'\b\d{5}(-\d{4})?\b',
        'ip_address': r'\b(?:\d{1,3}\.){3}\d{1,3}\b',
    }
    
    # Common name patterns (basic detection)
    COMMON_NAMES_PATTERN = r'\b(my name is|I\'m|I am|call me|named)\s+([A-Z][a-z]+)\b'
    LOCATION_PATTERN = r'\b(in|at|from|live in|located in)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b'
    
    def __init__(self):
        """Initialize the safeguard layer with encryption key"""
        self._encryption_key = self._get_or_create_key()
        self._fernet = Fernet(self._encryption_key)
    
    def _get_or_create_key(self) -> bytes:
        """Get encryption key from environment or generate one"""
        key_env = os.environ.get('ENCRYPTION_KEY')
        
        if key_env:
            # Derive a proper Fernet key from the environment variable
            salt = os.environ.get('ENCRYPTION_SALT', 'smart_companion_salt').encode()
            kdf = PBKDF2HMAC(
                algorithm=hashes.SHA256(),
                length=32,
                salt=salt,
                iterations=100000,
            )
            key = base64.urlsafe_b64encode(kdf.derive(key_env.encode()))
            return key
        else:
            # Generate a new key for development (should use env var in production)
            return Fernet.generate_key()
    
    def mask_pii(self, text: str) -> Tuple[str, Dict[str, str]]:
        """
        Detect and mask PII in text before sending to LLM.
        
        Args:
            text: The input text that may contain PII
            
        Returns:
            Tuple of (masked_text, pii_map) where pii_map can restore original values
        """
        masked_text = text
        pii_map = {}
        
        # Mask standard PII patterns
        for pii_type, pattern in self.PII_PATTERNS.items():
            matches = re.finditer(pattern, masked_text, re.IGNORECASE)
            for match in matches:
                original = match.group()
                placeholder = f"[{pii_type.upper()}_{uuid.uuid4().hex[:8]}]"
                pii_map[placeholder] = original
                masked_text = masked_text.replace(original, placeholder, 1)
        
        # Mask potential names mentioned in context
        name_matches = re.finditer(self.COMMON_NAMES_PATTERN, masked_text, re.IGNORECASE)
        for match in name_matches:
            name = match.group(2)
            placeholder = f"[NAME_{uuid.uuid4().hex[:8]}]"
            pii_map[placeholder] = name
            masked_text = masked_text.replace(name, placeholder, 1)
        
        # Mask locations
        location_matches = re.finditer(self.LOCATION_PATTERN, masked_text, re.IGNORECASE)
        for match in location_matches:
            location = match.group(2)
            placeholder = f"[LOCATION_{uuid.uuid4().hex[:8]}]"
            pii_map[placeholder] = location
            masked_text = masked_text.replace(location, placeholder, 1)
        
        return masked_text, pii_map
    
    def restore_pii(self, micro_win: MicroWin, pii_map: Dict[str, str]) -> MicroWin:
        """
        Restore masked PII in a MicroWin object.
        
        Args:
            micro_win: The MicroWin with potentially masked content
            pii_map: The mapping of placeholders to original values
            
        Returns:
            MicroWin with restored original values
        """
        # Create a copy to avoid modifying the original
        restored = micro_win.model_copy()
        
        # Restore PII in all text fields
        for placeholder, original in pii_map.items():
            restored.title = restored.title.replace(placeholder, original)
            restored.description = restored.description.replace(placeholder, original)
            if restored.tips:
                restored.tips = [tip.replace(placeholder, original) for tip in restored.tips]
            if restored.sensory_notes:
                restored.sensory_notes = restored.sensory_notes.replace(placeholder, original)
        
        return restored
    
    def encrypt(self, data: str) -> str:
        """
        Encrypt data before storage.
        
        Args:
            data: Plain text data to encrypt
            
        Returns:
            Base64-encoded encrypted string
        """
        if not data:
            return data
        
        encrypted = self._fernet.encrypt(data.encode())
        return base64.urlsafe_b64encode(encrypted).decode()
    
    def decrypt(self, encrypted_data: str) -> str:
        """
        Decrypt data after retrieval from storage.
        
        Args:
            encrypted_data: Base64-encoded encrypted string
            
        Returns:
            Decrypted plain text
        """
        if not encrypted_data:
            return encrypted_data
        
        try:
            decoded = base64.urlsafe_b64decode(encrypted_data.encode())
            decrypted = self._fernet.decrypt(decoded)
            return decrypted.decode()
        except Exception:
            # If decryption fails, return original (might be unencrypted legacy data)
            return encrypted_data
    
    def hash_user_id(self, user_id: str) -> str:
        """
        Create a consistent hash of user ID for anonymous analytics.
        
        Args:
            user_id: The original user identifier
            
        Returns:
            SHA-256 hash of the user ID
        """
        return hashlib.sha256(user_id.encode()).hexdigest()[:16]
    
    def sanitize_for_logging(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Remove sensitive fields from data before logging.
        
        Args:
            data: Dictionary that may contain sensitive data
            
        Returns:
            Sanitized dictionary safe for logging
        """
        sensitive_fields = {'password', 'token', 'api_key', 'secret', 'ssn', 'credit_card'}
        
        sanitized = {}
        for key, value in data.items():
            if any(field in key.lower() for field in sensitive_fields):
                sanitized[key] = '[REDACTED]'
            elif isinstance(value, dict):
                sanitized[key] = self.sanitize_for_logging(value)
            else:
                sanitized[key] = value
        
        return sanitized
