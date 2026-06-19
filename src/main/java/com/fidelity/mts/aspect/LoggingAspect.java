package com.fidelity.mts.aspect;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class LoggingAspect {

    @Around("execution(* com.fidelity.mts.service.*.*(..))")
    public Object logExecutionTime(ProceedingJoinPoint joinPoint) throws Throwable {

        long start = System.currentTimeMillis();

        System.out.println("START: " + joinPoint.getSignature());

        Object result = joinPoint.proceed();

        long end = System.currentTimeMillis();

        System.out.println("END: " + joinPoint.getSignature());
        System.out.println("TIME TAKEN: " + (end - start) + "ms");

        return result;
    }
}