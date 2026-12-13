
package com.organizar.organizar_rotina.controller;

import com.organizar.organizar_rotina.dto.UsuarioLoginRequest;
import com.organizar.organizar_rotina.dto.UsuarioResponse;
import com.organizar.organizar_rotina.entity.Usuario;
import com.organizar.organizar_rotina.repository.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final UsuarioRepository usuarioRepository;

    public AuthController(
            AuthenticationManager authenticationManager,
            SecurityContextRepository securityContextRepository,
            UsuarioRepository usuarioRepository
    ) {
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken csrfToken) {
        return Map.of("token", csrfToken.getToken());
    }


    @PostMapping("/login")
    public UsuarioResponse login(
            @Valid @RequestBody UsuarioLoginRequest dados,
            HttpServletRequest request,
            HttpServletResponse response
    ) {

        Authentication autenticacao;

        try {
            autenticacao = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(
                            dados.email().trim().toLowerCase(),
                            dados.senha()
                    )
            );
        } catch (AuthenticationException erro) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "E-mail ou senha inválidos."
            );
        }

        request.getSession(true);
        request.changeSessionId();

        SecurityContext contexto =
                SecurityContextHolder.createEmptyContext();

        contexto.setAuthentication(autenticacao);
        SecurityContextHolder.setContext(contexto);

        securityContextRepository.saveContext(
                contexto,
                request,
                response
        );

        Usuario usuario = usuarioRepository.findByEmail(
                autenticacao.getName()
        ).orElseThrow();

        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail()
        );
    }
    @GetMapping("/me")
    public UsuarioResponse usuarioAtual(Authentication autenticacao) {

        Usuario usuario = usuarioRepository.findByEmail(
                autenticacao.getName()
        ).orElseThrow();

        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail()
        );
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication autenticacao
    ) {
        new SecurityContextLogoutHandler().logout(
                request,
                response,
                autenticacao
        );

        return ResponseEntity.noContent().build();
    }

}

