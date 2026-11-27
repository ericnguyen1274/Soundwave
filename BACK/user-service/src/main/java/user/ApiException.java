package user;

/** Loi nghiep vu (email trung, sai mat khau...) -> tra ve HTTP 400 voi message ro rang. */
public class ApiException extends RuntimeException {
    public ApiException(String message) {
        super(message);
    }
}
