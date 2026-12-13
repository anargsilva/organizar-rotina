package com.organizar.organizar_rotina.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record UsuarioLoginRequest(

        @NotBlank
        @Email
        String email,

        @NotBlank
        String senha

) {}

