package backend.controller;

import backend.auth.AuthInterceptor;
import backend.model.User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;

@RestController
@RequestMapping("/wallet")
public class WalletController {

    public record WalletResponse(String name, String username, BigDecimal balance) {}

    @GetMapping
    public WalletResponse getWallet(@RequestAttribute(AuthInterceptor.CURRENT_USER) User currentUser) {
        return new WalletResponse(currentUser.getName(), currentUser.getUsername(), currentUser.getBalance());
    }
}