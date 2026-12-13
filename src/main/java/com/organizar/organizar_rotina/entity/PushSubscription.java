package com.organizar.organizar_rotina.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

    @Entity
    @Table(name = "inscricoes_push")
    @Getter
    @Setter
    @NoArgsConstructor
    public class PushSubscription {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(nullable = false, unique = true, length = 2000)
        private String endpoint;

        @Column(nullable = false, length = 500)
        private String p256dh;

        @Column(nullable = false, length = 500)
        private String auth;
}
