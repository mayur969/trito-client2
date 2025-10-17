import { PickedAsset } from "@/hooks/useImagePicker";

interface FormData {
    name: string;
    username: string;
    dob: string;
    email: string;
    password: string;
    gender: string;
}

interface ValidationResult {
    isValid: boolean;
    newErrors: {
        name: string;
        username: string;
        dob: string;
        email: string;
        password: string;
        gender: string;
    };
}

export const RegisterFormValidations = (formData: FormData): ValidationResult => {
    let isValid = true;
    const newErrors = {
        name: "",
        username: "",
        dob: "",
        email: "",
        password: "",
        gender: "",
    };

    // Name validation
    if (!formData.name.trim()) {
        newErrors.name = "Name is required";
        isValid = false;
    } else if (formData.name.length < 2) {
        newErrors.name = "Name must be at least 2 characters long";
        isValid = false;
    } else if (!/^[a-zA-Z\s]+$/.test(formData.name.trim())) {
        newErrors.name = "Name can only contain letters and spaces";
        isValid = false;
    }

    // Username validation
    if (!formData.username.trim()) {
        newErrors.username = "Username is required";
        isValid = false;
    } else if (formData.username.length < 3) {
        newErrors.username = "Username must be at least 3 characters long";
        isValid = false;
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
        newErrors.username = "Username can only contain letters, numbers, and underscores";
        isValid = false;
    }

    // Date of birth validation
    if (!formData.dob) {
        newErrors.dob = "Date of birth is required";
        isValid = false;
    } else {
        const dobDate = new Date(formData.dob);
        const today = new Date();
        const age = today.getFullYear() - dobDate.getFullYear();
        const isBirthdayPassed = today.getMonth() > dobDate.getMonth() || (today.getMonth() === dobDate.getMonth() && today.getDate() >= dobDate.getDate())


        if (isNaN(dobDate.getTime())) {
            newErrors.dob = "Invalid date format";
            isValid = false;
        } else if (age < 16 || (age === 16 && !isBirthdayPassed)) {
            newErrors.dob = "You must be at least 16 years old";
            isValid = false;
        }
    }

    // Email validation
    if (formData.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email.trim())) {
            newErrors.email = "Please enter a valid email address";
            isValid = false;
        }
    }

    // Password validation
    if (!formData.password) {
        newErrors.password = "Password is required";
        isValid = false;
    } else {
        const passwordChecks = {
            length: formData.password.length >= 8,
            uppercase: /[A-Z]/.test(formData.password),
            number: /[0-9]/.test(formData.password),
            specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password),
        };

        if (!passwordChecks.length) {
            newErrors.password = "Password must be at least 8 characters long";
            isValid = false;
        } else if (!passwordChecks.uppercase) {
            newErrors.password = "Password must contain at least one uppercase letter";
            isValid = false;
        } else if (!passwordChecks.number) {
            newErrors.password = "Password must contain at least one number";
            isValid = false;
        } else if (!passwordChecks.specialChar) {
            newErrors.password = "Password must contain at least one special character";
            isValid = false;
        }
    }

    // Add gender validation
    if (!formData.gender) {
        newErrors.gender = "Please select your gender";
        isValid = false;
    }

    return { isValid, newErrors };
};

export const isValidUrl = (string: string): boolean => {
    try {
        new URL(string);
        return true;
    } catch {
        return false;
    }
};

export const validateMediaFile = (
    file: PickedAsset
): { status: boolean; msg: string } => {
    const { type, size, duration } = file;

    const isVideo = type.startsWith("video/");
    const isImage = type.startsWith("image/");

    if (size == null || (isVideo && duration == null)) {
        return {
            status: false,
            msg: "Invalid media file.",
        };
    }

    if (isVideo && duration != null) {
        const durationSec = duration / 1000;

        if (durationSec < 5 || durationSec > 150) {
            return {
                status: false,
                msg: "Video duration must be between 5 seconds and 2 minutes 30 seconds.",
            };
        }

        const maxVideoSize = 2 * 1024 * 1024 * 1024;
        if (size > maxVideoSize) {
            return {
                status: false,
                msg: "Video file size must be less than 2 GB.",
            };
        }
    }

    if (isImage) {
        const maxImageSize = 10 * 1024 * 1024;
        if (size > maxImageSize) {
            return {
                status: false,
                msg: "Image file size must be less than 10 MB.",
            };
        }
    }

    return {
        status: true,
        msg: "",
    };
};
